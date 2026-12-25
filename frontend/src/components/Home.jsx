import { Video, Users, Link as LinkIcon } from "lucide-react";

function Home() {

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