
import React, { useState } from 'react';
import './StudyTogether.css';

function StudyTogether() {
    const [roomCode, setRoomCode] = useState('');
    const [createdRoom, setCreatedRoom] = useState(null);
    const [joinedRoom, setJoinedRoom] = useState(null);
    const [copied, setCopied] = useState(false);

    // CREATE ROOM
    const handleCreateRoom = () => {
        const newRoom = {
            name: 'Study Room',
            code: Math.random()
                .toString(36)
                .substring(2, 8)
                .toUpperCase()
        };

        setCreatedRoom(newRoom);
        setJoinedRoom(null);
        setCopied(false);
    };

    // COPY ROOM CODE
    const handleCopyCode = async () => {
        try {
            await navigator.clipboard.writeText(createdRoom.code);
            setCopied(true);

            setTimeout(() => {
                setCopied(false);
            }, 2000);

        } catch (error) {
            alert('Unable to copy room code.');
        }
    };

    return (
        <div className="study-together">

            {/* HEADER */}
            <div className="study-together-header">
                <h2>Study Together 👥</h2>
                <p>
                    Connect with other students and make studying more productive.
                </p>
            </div>

            {/* ROOM OPTIONS */}
            <div className="study-room-options">

                {/* CREATE ROOM */}
                <div className="study-room-card">
                    <div className="room-icon">✨</div>

                    <h3>Create a Study Room</h3>

                    <p>
                        Start a study session and invite your friends.
                    </p>

                    <button onClick={handleCreateRoom}>
                        Create Room ✨
                    </button>
                </div>

                {/* JOIN ROOM */}
                <div className="study-room-card">
                    <div className="room-icon">🚀</div>

                    <h3>Join a Study Room</h3>

                    <p>
                        Have a room code? Enter it to join your friends.
                    </p>

                    <input
                        type="text"
                        placeholder="Enter room code"
                        value={roomCode}
                        onChange={(e) =>
                            setRoomCode(e.target.value.toUpperCase())
                        }
                    />

                    <button disabled={!roomCode.trim()}>
                        Join Room
                    </button>
                </div>

            </div>

            {/* CREATED ROOM DETAILS */}
            {createdRoom && (
                <div className="created-room">

                    <h3>🎉 Your Study Room is Ready!</h3>

                    <p>Your room has been created successfully.</p>

                    <div className="room-code-display">
                        <span>Room Code</span>
                        <strong>{createdRoom.code}</strong>
                    </div>

                    <p>
                        Share this code with your friends so they can join!
                    </p>

                    <button
                        className="copy-code-btn"
                        onClick={handleCopyCode}
                    >
                        {copied ? '✓ Copied!' : '📋 Copy Code'}
                    </button>

                </div>
            )}

        </div>
    );
}

export default StudyTogether;
