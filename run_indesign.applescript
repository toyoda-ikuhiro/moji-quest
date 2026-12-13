on run argv
  set f to item 1 of argv
  tell application id "com.adobe.InDesign"
    with timeout of 3600 seconds
      return do script "try { $.evalFile(File(" & quote & f & quote & ")); } catch(e) { 'ERR line ' + e.line + ': ' + e.message; }" language javascript
    end timeout
  end tell
end run
