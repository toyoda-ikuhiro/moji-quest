on run argv
  set f to item 1 of argv
  tell application id "com.adobe.AfterEffects.application"
    with timeout of 3000 seconds
      DoScriptFile f
    end timeout
  end tell
end run
