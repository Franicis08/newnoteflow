import { useState } from "react";
import { useConfirm } from "../context/ConfirmContext";
import * as FiIcons from "react-icons/fi";
import { FiFileText, FiUpload, FiGrid, FiSearch, FiX } from "react-icons/fi";

const QUICK_ICON_KEYS = [
  "FiFileText",
  "FiBookOpen",
  "FiBriefcase",
  "FiCheckSquare",
  "FiStar",
  "FiHeart",
  "FiCode",
  "FiFolder",
];

const ALL_NOTE_ICON_KEYS = [
  "FiFileText",
  "FiFile",
  "FiFolder",
  "FiBook",
  "FiBookOpen",
  "FiBookmark",
  "FiBriefcase",
  "FiCalendar",
  "FiClock",
  "FiCheckSquare",
  "FiCheckCircle",
  "FiStar",
  "FiHeart",
  "FiAward",
  "FiFlag",
  "FiTag",
  "FiPaperclip",
  "FiCode",
  "FiTerminal",
  "FiCpu",
  "FiDatabase",
  "FiGlobe",
  "FiLayers",
  "FiCamera",
  "FiImage",
  "FiMusic",
  "FiVideo",
  "FiHeadphones",
  "FiMic",
  "FiHome",
  "FiMapPin",
  "FiCompass",
  "FiShoppingBag",
  "FiShoppingCart",
  "FiDollarSign",
  "FiCreditCard",
  "FiTrendingUp",
  "FiPieChart",
  "FiUsers",
  "FiUser",
  "FiMessageSquare",
  "FiMail",
  "FiPhone",
  "FiSun",
  "FiMoon",
  "FiCloud",
  "FiZap",
  "FiCoffee",
  "FiGift",
  "FiLock",
  "FiKey",
  "FiShield",
  "FiSettings",
  "FiTool",
  "FiEdit3",
];

function formatIconLabel(iconKey) {
  return iconKey
    .replace(/^Fi/, "")
    .replace(/([A-Z])/g, " $1")
    .trim();
}

export function NoteIconDisplay({ icon, className = "w-14 h-14 text-2xl" }) {
  if (icon?.type === "custom" && icon.value) {
    return (
      <div
        className={`rounded-xl bg-purple-100 flex items-center justify-center overflow-hidden ${className}`}
      >
        <img
          src={icon.value}
          alt="Note icon"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  const IconComponent =
    icon?.type === "react-icon" && FiIcons[icon.value]
      ? FiIcons[icon.value]
      : FiFileText;

  return (
    <div
      className={`rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center ${className}`}
    >
      <IconComponent />
    </div>
  );
}

export function NoteIconPicker({ value, onChange }) {
  const { notify } = useConfirm();
  const [showAllIcons, setShowAllIcons] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleCustomIconUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      notify({ title: "Image too large", message: "Custom icon image must be under 500KB." });
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      onChange({ type: "custom", value: reader.result });
      setShowAllIcons(false);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const filteredIcons = ALL_NOTE_ICON_KEYS.filter((key) =>
    formatIconLabel(key).toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const isExtraSelected =
    value?.type === "react-icon" &&
    !QUICK_ICON_KEYS.includes(value.value) &&
    FiIcons[value.value];

  const ExtraSelectedComp = isExtraSelected ? FiIcons[value.value] : null;

  return (
    <div className="mb-6">
      <label className="block text-gray-700 font-semibold mb-3">
        Note Icon
      </label>

      <div className="flex flex-wrap items-center gap-3">
        {QUICK_ICON_KEYS.map((iconKey) => {
          const IconComp = FiIcons[iconKey];
          const isSelected =
            value?.type === "react-icon" && value?.value === iconKey;

          return (
            <button
              key={iconKey}
              type="button"
              onClick={() => {
                onChange({ type: "react-icon", value: iconKey });
                setShowAllIcons(false);
              }}
              title={formatIconLabel(iconKey)}
              className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl border transition ${
                isSelected
                  ? "bg-purple-700 text-white border-purple-700 shadow-sm"
                  : "bg-purple-50 text-purple-600 border-purple-100 hover:bg-purple-100"
              }`}
            >
              <IconComp />
            </button>
          );
        })}

        {ExtraSelectedComp && (
          <div className="w-12 h-12 rounded-xl bg-purple-700 text-white border border-purple-700 shadow-sm flex items-center justify-center text-xl">
            <ExtraSelectedComp />
          </div>
        )}

        {value?.type === "custom" && (
          <div className="relative">
            <img
              src={value.value}
              alt="Custom icon"
              className="w-12 h-12 rounded-xl object-cover border-2 border-purple-700"
            />
            <button
              type="button"
              onClick={() =>
                onChange({ type: "react-icon", value: "FiFileText" })
              }
              title="Remove custom icon"
              className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full p-0.5 shadow hover:bg-red-700"
            >
              <FiX size={12} />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => setShowAllIcons((prev) => !prev)}
          className={`inline-flex items-center gap-2 h-12 px-4 rounded-xl border text-sm font-medium transition ${
            showAllIcons
              ? "border-purple-600 bg-purple-50 text-purple-700"
              : "border-gray-300 text-gray-600 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700"
          }`}
        >
          <FiGrid />
          <span>More Icons</span>
        </button>

        <label className="inline-flex items-center gap-2 h-12 px-4 rounded-xl border border-dashed border-gray-300 text-sm font-medium text-gray-600 hover:border-purple-400 hover:bg-purple-50 hover:text-purple-700 cursor-pointer transition">
          <FiUpload />
          <span>Custom Image</span>
          <input
            type="file"
            accept="image/*"
            onChange={handleCustomIconUpload}
            className="hidden"
          />
        </label>
      </div>

      {showAllIcons && (
        <div className="mt-3 p-4 bg-gray-50 border border-gray-200 rounded-xl max-w-lg">
          <div className="relative mb-3">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search icons (e.g., book, star, code, shopping, coffee)..."
              className="w-full text-sm bg-white border border-gray-200 rounded-lg pl-9 pr-3 py-2 outline-none focus:ring-2 focus:ring-purple-400"
            />
          </div>

          <div className="grid grid-cols-7 sm:grid-cols-9 gap-2 max-h-48 overflow-y-auto pr-1">
            {filteredIcons.map((iconKey) => {
              const IconComp = FiIcons[iconKey];
              if (!IconComp) return null;

              const isSelected =
                value?.type === "react-icon" && value?.value === iconKey;

              return (
                <button
                  key={iconKey}
                  type="button"
                  title={formatIconLabel(iconKey)}
                  onClick={() => {
                    onChange({ type: "react-icon", value: iconKey });
                    setShowAllIcons(false);
                  }}
                  className={`h-10 rounded-lg flex items-center justify-center text-lg border transition ${
                    isSelected
                      ? "bg-purple-700 text-white border-purple-700"
                      : "bg-white text-gray-700 border-gray-200 hover:border-purple-400 hover:text-purple-700"
                  }`}
                >
                  <IconComp />
                </button>
              );
            })}
          </div>

          {filteredIcons.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-4">
              No icons match "{searchQuery}"
            </p>
          )}
        </div>
      )}
    </div>
  );
}
