
import { useState, useEffect } from "react";

function Profile({ user, logout, updateProfile }) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");

  useEffect(() => {
    setName(user?.name || "");
    setEmail(user?.email || "");
  }, [user]);

  const handleSave = async () => {
    if (!name.trim() || !email.trim()) {
      alert("Please fill in all fields");
      return;
    }

    const success = await updateProfile(name, email);

    if (success) {
      setIsEditing(false);
    }
  };

  const cancelEditing = () => {
    setName(user?.name || "");
    setEmail(user?.email || "");
    setIsEditing(false);
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>My Profile</h1>
        <p>Manage your account information.</p>
      </div>

      <div className="card profile-card">
        <div className="profile-avatar">
          <span>👤</span>
        </div>

        <h2>Account Details</h2>

        {isEditing ? (
          <div className="profile-edit-form">
            <label>Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />

            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
            />

            <div className="profile-actions">
              <button onClick={handleSave}>
                Save Changes
              </button>

              <button
                className="cancel-btn"
                onClick={cancelEditing}
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="profile-details">
              <div>
                <strong>Name</strong>
                <p>{user?.name || "User"}</p>
              </div>

              <div>
                <strong>Email</strong>
                <p>{user?.email || "Not available"}</p>
              </div>
            </div>

            <button onClick={() => setIsEditing(true)}>
              ✏️ Edit Profile
            </button>
          </>
        )}

        <button className="remove-btn" onClick={logout}>
          Logout
        </button>
      </div>
    </div>
  );
}

export default Profile;
