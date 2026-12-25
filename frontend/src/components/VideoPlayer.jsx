function VideoPlayer({ stream, muted, label }) {

    return (

        <div className="video-wrapper">

            <video
                ref={(video) => {

                    if (video && video.srcObject !== stream) {

                        video.srcObject = stream || null;

                    }

                }}
                autoPlay
                playsInline
                muted={muted}
            />

            <span className="video-label">
                {label}
            </span>

        </div>

    );

}

export default VideoPlayer;