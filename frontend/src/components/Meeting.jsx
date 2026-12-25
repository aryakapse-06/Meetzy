import { useEffect, useRef, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
    Mic,
    MicOff,
    Video,
    VideoOff,
    PhoneOff,
    Copy,
    Users
} from "lucide-react";

import VideoPlayer from "./VideoPlayer";
import { connectWebSocket } from "../services/websocket";


function Meeting() {

    const { roomId } = useParams();

    const navigate = useNavigate();

    const localVideoRef = useRef(null);

    const socketRef = useRef(null);

    const peerRef = useRef(null);

    const localStreamRef = useRef(null);

    const pendingCandidates = useRef([]);


    const [localStream, setLocalStream] = useState(null);

    const [remoteStream, setRemoteStream] = useState(null);

    const [muted, setMuted] = useState(false);

    const [cameraOff, setCameraOff] = useState(false);

    const [status, setStatus] = useState("Connecting...");

    const [role, setRole] = useState("");

    const [error, setError] = useState("");


    const meetingLink = window.location.href;


    useEffect(() => {

        let mounted = true;


        async function startMeeting() {

            try {

                // Get camera and microphone

                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });

                if (!mounted) {

                    stream.getTracks().forEach(track => track.stop());

                    return;

                }

                localStreamRef.current = stream;

                setLocalStream(stream);


                // Connect WebSocket

                const socket = connectWebSocket(roomId);

                socketRef.current = socket;


                socket.onopen = () => {

                    console.log("WebSocket connected");

                };


                socket.onmessage = async (event) => {

                    const data = JSON.parse(event.data);


                    // Participant successfully connected

                    if (data.type === "connected") {

                        setRole(data.role);

                        setStatus(
                            data.role === "host"
                                ? "Waiting for someone to join..."
                                : "Joining meeting..."
                        );

                    }


                    // Room is full

                    if (data.type === "room-full") {

                        setError("This meeting already has two participants.");

                        setStatus("Meeting full");

                        return;

                    }


                    // Second participant joined

                    if (data.type === "peer-joined") {

                        setStatus("Participant joined");

                        await createOffer();

                    }


                    // Receive WebRTC offer

                    if (data.type === "offer") {

                        await handleOffer(data.offer);

                    }


                    // Receive WebRTC answer

                    if (data.type === "answer") {

                        await handleAnswer(data.answer);

                    }


                    // Receive ICE candidate

                    if (data.type === "ice-candidate") {

                        await handleIceCandidate(data.candidate);

                    }


                    // Other participant left

                    if (data.type === "peer-left") {

                        setStatus("Participant left the meeting");

                        peerRef.current?.close();

                        peerRef.current = null;

                        setRemoteStream(null);

                        pendingCandidates.current = [];

                    }

                };


                socket.onerror = () => {

                    setError("Connection error. Please try again.");

                };


                socket.onclose = () => {

                    if (mounted) {

                        setStatus("Disconnected");

                    }

                };


            } catch (error) {

                console.error(error);

                if (mounted) {

                    setError(
                        "Camera or microphone access failed. Please allow permissions."
                    );

                }

            }

        }


        // Create WebRTC connection

        function createPeerConnection() {

            if (peerRef.current) {

                return peerRef.current;

            }


            const peer = new RTCPeerConnection({

                iceServers: [

                    {
                        urls: "stun:stun.l.google.com:19302"
                    }

                ]

            });


            peerRef.current = peer;


            // Add local audio and video

            localStreamRef.current.getTracks().forEach(track => {

                peer.addTrack(track, localStreamRef.current);

            });


            // Receive remote video and audio

            peer.ontrack = (event) => {

                const stream = event.streams[0];

                if (stream) {

                    setRemoteStream(stream);

                }

            };


            // Send ICE candidates

            peer.onicecandidate = (event) => {

                if (event.candidate && socketRef.current?.readyState === WebSocket.OPEN) {

                    socketRef.current.send(JSON.stringify({

                        type: "ice-candidate",

                        candidate: event.candidate

                    }));

                }

            };


            peer.onconnectionstatechange = () => {

                console.log(
                    "WebRTC state:",
                    peer.connectionState
                );

                if (peer.connectionState === "connected") {

                    setStatus("Connected");

                }

                if (peer.connectionState === "failed") {

                    setStatus("Connection failed");

                }

                if (peer.connectionState === "disconnected") {

                    setStatus("Connection interrupted");

                }

            };


            return peer;

        }


        // Host creates offer

        async function createOffer() {

            try {

                const peer = createPeerConnection();

                const offer = await peer.createOffer();

                await peer.setLocalDescription(offer);


                socketRef.current.send(JSON.stringify({

                    type: "offer",

                    offer: peer.localDescription

                }));

            } catch (error) {

                console.error("Offer error:", error);

            }

        }


        // Guest receives offer and creates answer

        async function handleOffer(offer) {

            try {

                const peer = createPeerConnection();

                await peer.setRemoteDescription(
                    new RTCSessionDescription(offer)
                );


                // Add candidates received early

                for (const candidate of pendingCandidates.current) {

                    await peer.addIceCandidate(candidate);

                }

                pendingCandidates.current = [];


                const answer = await peer.createAnswer();

                await peer.setLocalDescription(answer);


                socketRef.current.send(JSON.stringify({

                    type: "answer",

                    answer: peer.localDescription

                }));

            } catch (error) {

                console.error("Offer handling error:", error);

            }

        }


        // Host receives answer

        async function handleAnswer(answer) {

            try {

                const peer = peerRef.current;

                if (!peer) return;


                await peer.setRemoteDescription(
                    new RTCSessionDescription(answer)
                );


                for (const candidate of pendingCandidates.current) {

                    await peer.addIceCandidate(candidate);

                }

                pendingCandidates.current = [];


            } catch (error) {

                console.error("Answer handling error:", error);

            }

        }


        // Receive ICE candidate

        async function handleIceCandidate(candidate) {

            try {

                const peer = peerRef.current;

                const iceCandidate = new RTCIceCandidate(candidate);


                if (peer && peer.remoteDescription) {

                    await peer.addIceCandidate(iceCandidate);

                } else {

                    pendingCandidates.current.push(iceCandidate);

                }

            } catch (error) {

                console.error("ICE candidate error:", error);

            }

        }


        startMeeting();


        return () => {

            mounted = false;


            if (socketRef.current) {

                socketRef.current.close();

            }


            if (peerRef.current) {

                peerRef.current.close();

            }


            if (localStreamRef.current) {

                localStreamRef.current.getTracks().forEach(track => {

                    track.stop();

                });

            }

        };


    }, [roomId]);


    // Toggle microphone

    function toggleMic() {

        if (!localStreamRef.current) return;


        const audioTracks = localStreamRef.current.getAudioTracks();

        audioTracks.forEach(track => {

            track.enabled = !track.enabled;

        });

        setMuted(!muted);

    }


    // Toggle camera

    function toggleCamera() {

        if (!localStreamRef.current) return;


        const videoTracks = localStreamRef.current.getVideoTracks();

        videoTracks.forEach(track => {

            track.enabled = !track.enabled;

        });

        setCameraOff(!cameraOff);

    }


    // Copy meeting link

    async function copyMeetingLink() {

        try {

            await navigator.clipboard.writeText(meetingLink);

            alert("Meeting link copied!");

        } catch (error) {

            alert("Could not copy link. Please copy it manually.");

        }

    }


    // Leave meeting

    function leaveMeeting() {

        if (socketRef.current) {

            socketRef.current.close();

        }


        if (peerRef.current) {

            peerRef.current.close();

        }


        if (localStreamRef.current) {

            localStreamRef.current.getTracks().forEach(track => {

                track.stop();

            });

        }


        navigate("/");

    }


    return (

        <div className="meeting-page">


            <header className="meeting-header">

                <h2 className="logo">

                    <Video size={25} />

                    Meetzy

                </h2>


                <div className="room-info">

                    <span>Room: {roomId}</span>

                    <button onClick={copyMeetingLink}>

                        <Copy size={16} />

                        Copy link

                    </button>

                </div>

            </header>


            <main className="meeting-main">


                <div className="meeting-title">

                    <h2>Your meeting</h2>

                    <span className="status">

                        <span className="status-dot"></span>

                        {status}

                    </span>

                </div>


                {error && (

                    <div className="error-message">

                        {error}

                    </div>

                )}


                <div className="video-grid">


                    <VideoPlayer
                        stream={localStream}
                        muted={true}
                        label="You"
                    />


                    {remoteStream ? (

                        <VideoPlayer
                            stream={remoteStream}
                            muted={false}
                            label="Participant"
                        />

                    ) : (

                        <div className="waiting-card">

                            <Users size={45} />

                            <h3>Waiting for participant</h3>

                            <p>Share your meeting link to invite someone.</p>

                            <button onClick={copyMeetingLink}>

                                <Copy size={16} />

                                Copy invitation link

                            </button>

                        </div>

                    )}


                </div>


                <div className="meeting-controls">


                    <button
                        className={muted ? "control-button active" : "control-button"}
                        onClick={toggleMic}
                        title="Toggle microphone"
                    >

                        {muted ? <MicOff /> : <Mic />}

                        <span>{muted ? "Unmute" : "Mute"}</span>

                    </button>


                    <button
                        className={cameraOff ? "control-button active" : "control-button"}
                        onClick={toggleCamera}
                        title="Toggle camera"
                    >

                        {cameraOff ? <VideoOff /> : <Video />}

                        <span>{cameraOff ? "Start video" : "Stop video"}</span>

                    </button>


                    <button
                        className="leave-button"
                        onClick={leaveMeeting}
                        title="Leave meeting"
                    >

                        <PhoneOff />

                        <span>Leave</span>

                    </button>


                </div>


                <p className="participant-info">

                    {role === "host"
                        ? "You created this meeting"
                        : role === "guest"
                            ? "You joined this meeting"
                            : "Connecting to meeting..."
                    }

                </p>


            </main>

        </div>

    );

}


export default Meeting;