
import { useState } from "react";
import EmojiInput from "../components/EmojiInput";

function Groups({
  groups,
  groupName,
  setGroupName,
  membersText,
  setMembersText,
  createGroup,
  selectGroup,
  selectedGroup,
  editGroup,
  deleteGroup,
}) {
  const [editingGroup, setEditingGroup] = useState(null);
  const [editName, setEditName] = useState("");
  const [editMembers, setEditMembers] = useState("");

  const startEditing = (group) => {
    setEditingGroup(group);
    setEditName(group.name);
    setEditMembers(group.members.join(", "));
  };

  const saveChanges = () => {
    const memberNames = editMembers
      .split(",")
      .map((member) => member.trim())
      .filter(Boolean);

    const uniqueMembers = [
      ...new Set(memberNames.map((member) => member.toLowerCase())),
    ];

    if (!editName.trim()) {
      alert("Please enter a group name");
      return;
    }

    if (memberNames.length < 2 || memberNames.length > 6) {
      alert("A group must have 2 to 6 members");
      return;
    }

    if (uniqueMembers.length !== memberNames.length) {
      alert("Please remove duplicate member names");
      return;
    }

    editGroup(editingGroup._id, editName.trim(), memberNames);
    setEditingGroup(null);
  };

  return (
    <div className="page-content">
      <div className="page-heading">
        <h1>My Groups</h1>
        <p>Create and manage your expense-sharing groups.</p>
      </div>

      <div className="card">
        <h2>Create a New Group</h2>

        <div className="input-group">
          <EmojiInput
            placeholder="Group name"
            value={groupName}
            onChange={setGroupName}
          />

          <input
            type="text"
            placeholder="Members (separate with commas)"
            value={membersText}
            onChange={(e) => setMembersText(e.target.value)}
          />

          <button onClick={createGroup}>
            Create Group
          </button>
        </div>
      </div>

      <div className="card">
        <h2>Your Groups</h2>

        {groups.length === 0 ? (
          <p>No groups created yet.</p>
        ) : (
          <div className="member-list">
            {groups.map((group) => (
              <div className="member" key={group._id}>
                <div>
                  <strong>{group.name}</strong>
                  <p>{group.members.length} members</p>
                </div>

                <div className="group-actions">
                  <button onClick={() => selectGroup(group)}>
                    {selectedGroup?._id === group._id
                      ? "Selected"
                      : "Open Group"}
                  </button>

                  <button onClick={() => startEditing(group)}>
                    Edit
                  </button>

                  <button
                    onClick={() => deleteGroup(group._id)}
                    className="delete-btn"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingGroup && (
        <div className="edit-group-modal">
          <div className="edit-group-content">
            <h2>Edit Group</h2>

            <label>Group Name</label>
            <EmojiInput
              placeholder="Group name"
              value={editName}
              onChange={setEditName}
            />

            <label>Members (separate with commas)</label>
            <input
              type="text"
              placeholder="Enter member names"
              value={editMembers}
              onChange={(e) => setEditMembers(e.target.value)}
            />

            <p className="edit-hint">
              Enter 2 to 6 members, separated by commas.
              Members involved in existing expenses cannot be removed.
            </p>

            <div className="group-actions">
              <button onClick={saveChanges}>
                Save Changes
              </button>

              <button
                onClick={() => setEditingGroup(null)}
                className="delete-btn"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Groups;
