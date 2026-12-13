on run argv
  set f to item 1 of argv
  tell application id "com.adobe.Photoshop"
    activate
    with timeout of 3600 seconds
      return do javascript "try { $.evalFile(File(" & quote & f & quote & ")); } catch(e) { 'ERR line ' + e.line + ': ' + e.message; }"
    end timeout
  end tell
end run
