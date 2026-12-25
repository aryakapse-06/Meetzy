import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Video, Users, Link as LinkIcon } from "lucide-react";

function Home() {

    const navigate = useNavigate();

    const [roomId, setRoomId] = useState("");

    const [loading, setLoading] = useState(false);


    async function createMeeting() {

        try {

            setLoading(true);

            const response = await fetch(
                "http://localhost:8000/api/rooms",
                {
                    method: "POST"
                }
            );

            if (!response.ok) {
                throw new Error("Could not create meeting");
            }

            const data = await response.json();

            navigate(`/room/${data.room_id}`);

        } catch (error) {

            alert(error.message);

        } finally {

            setLoading(false);

        }

    }


    function joinMeeting() {

        if (!roomId.trim()) {

            alert("Please enter a meeting ID");

            return;

        }

        navigate(`/room/${roomId.trim()}`);

    }


    return (

        <div className="home-container">

            <nav className="navbar">

                <h2 className="logo">
                    <Video size={28} />
                    Meetzy
                </h2>

                <span className="nav-label">
                    Simple video meetings
                </span>

            </nav>


            <main className="home-content">

                <div className="hero-section">

                    <span className="tagline">
                        CONNECT FROM ANYWHERE
                    </span>

                    <h1>
                        Video meetings,
                        <br />
                        made simple.
                    </h1>

                    <p>
                        Create a meeting, share your link,
                        and connect face to face.
                    </p>


                    <div className="meeting-actions">

                        <button
                            className="create-button"
                            onClick={createMeeting}
                            disabled={loading}
                        >

                            <Video size={20} />

                            {loading
                                ? "Creating..."
                                : "Create a meeting"
                            }

                        </button>


                        <div className="join-section">

                            <input
                                type="text"
                                placeholder="Enter meeting ID"
                                value={roomId}
                                onChange={(e) =>
                                    setRoomId(e.target.value)
                                }
                            />

                            <button
                                className="join-button"
                                onClick={joinMeeting}
                            >
                                Join
                            </button>

                        </div>

                    </div>

                </div>


                <div className="feature-section">

                    <div className="feature-card">

                        <Video size={28} />

                        <h3>HD Video</h3>

                        <p>
                            Connect face to face.
                        </p>

                    </div>


                    <div className="feature-card">

                        <Users size={28} />

                        <h3>Private Rooms</h3>

                        <p>
                            Two people, one meeting.
                        </p>

                    </div>


                    <div className="feature-card">

                        <LinkIcon size={28} />

                        <h3>Easy Sharing</h3>

                        <p>
                            Share a meeting link.
                        </p>

                    </div>

                </div>

            </main>

        </div>

    );

}

export default Home;