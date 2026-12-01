cask "cockpit-tools" do
  version "1.5.5"
  sha256 "251ac09d010c8a2522ef94196ff7152d36d2bab9f8635db60d46c495b079c0da"

  url "https://github.com/2968687364/cockpit-tools/releases/download/v#{version}/AIFast.Link_#{version}_universal.dmg"
  name "AIFast Link"
  desc "Account manager for AI IDEs (Antigravity and Codex)"
  homepage "https://github.com/2968687364/cockpit-tools"

  auto_updates true

  app "AIFast Link.app"

  postflight_steps do
    run "/usr/bin/xattr",
        args: ["-cr", "{{appdir}}/AIFast Link.app"],
        sudo: true
  end

  zap trash: [
    "~/Library/Application Support/com.aifast.link",
    "~/Library/Caches/com.aifast.link",
    "~/Library/Preferences/com.aifast.link.plist",
    "~/Library/Saved Application State/com.aifast.link.savedState",
  ]

  caveats <<~EOS
    The app is automatically quarantined by macOS. A postflight hook has been added to remove this quarantine.
    If you still encounter the "App is damaged" error, please run:
      sudo xattr -rd com.apple.quarantine "/Applications/AIFast Link.app"
  EOS
end
