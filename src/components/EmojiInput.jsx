
import { useState } from "react";
import EmojiPicker from "emoji-picker-react";

function EmojiInput({ value, onChange, placeholder }) {
  const [showPicker, setShowPicker] = useState(false);

  const handleEmojiClick = (emojiData) => {
    onChange(value + emojiData.emoji);
    setShowPicker(false);
  };

  return (
    <div className="emoji-input-wrapper">
      <div className="emoji-input-row">
        <input
          type="text"
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />

        <button
          type="button"
          className="emoji-toggle"
          onClick={() => setShowPicker(!showPicker)}
        >
          😊
        </button>
      </div>

      {showPicker && (
        <div className="emoji-picker-popup">
          <EmojiPicker onEmojiClick={handleEmojiClick} />
        </div>
      )}
    </div>
  );
}

export default EmojiInput;
