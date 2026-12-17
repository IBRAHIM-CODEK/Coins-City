/** Step-by-step help for getting the save file off the phone and back on. */

const PATH = ['Internal storage', 'Android', 'data', 'com.sybogames…', 'files', 'enc'];

export function FindSteps() {
  return (
    <>
      <li>
        <h2>Find the profile file on your phone</h2>
        <p>Open your phone's file manager and go to this folder:</p>
        <ol className="path" aria-label="Folder path">
          {PATH.map((p) => (
            <li key={p}><span className="seg">{p}</span><span className="sep" aria-hidden="true">›</span></li>
          ))}
          <li><span className="file">profile</span></li>
        </ol>
        <p className="muted">
          The game's folder is the one whose name starts with <b>com.sybogames</b>. The file is called just <b>profile</b>,
          with no extension. It's normally inside <b>files › enc</b>. If there's no enc folder, look for it directly inside <b>files</b>.
        </p>
        <details className="help">
          <summary>Can't see the Android › data folder?</summary>
          <div className="body">
            <p className="muted">Android 11 and newer hide this folder from most file apps, so it may look empty or be missing. Use one of these ways in instead.</p>
            <div className="way">
              <h3>Use a computer</h3>
              <ol>
                <li>Connect your phone to a computer with a USB cable.</li>
                <li>On the phone, tap the USB notification and choose <b>File transfer</b>.</li>
                <li>On the computer, open the phone in File Explorer (or Finder with Android File Transfer on a Mac) and go to the folder above.</li>
                <li>Copy <b>profile</b> to the computer and open it here.</li>
              </ol>
              <p className="muted">On some very new phones the folder looks empty over USB too. If so, use Shizuku below.</p>
            </div>
            <div className="way">
              <h3>Use a file manager that can open it</h3>
              <p>
                Some file manager apps, such as <b>File Manager +</b>, can ask Android for permission to open Android › data.
                Install one, open the Android › data folder in it, and allow access when it asks. This doesn't work on every Android version.
              </p>
            </div>
            <div className="way">
              <h3>Use Shizuku</h3>
              <ol>
                <li>Install <b>Shizuku</b> from the Play Store and start it. On Android 11 and newer it starts through Wireless debugging, and the app walks you through it.</li>
                <li>Install a file manager that supports Shizuku and allow it when Shizuku asks.</li>
                <li>That file manager can now open Android › data and copy the file.</li>
              </ol>
            </div>
          </div>
        </details>
      </li>
      <li>
        <h2>Close the game and keep a backup</h2>
        <p>
          Fully close the game first (Settings › Apps › the game › <b>Force stop</b>), so it doesn't overwrite the file while you work.
          Then copy <b>profile</b> somewhere safe, like your Downloads folder, so you can put the original back if anything goes wrong.
        </p>
      </li>
    </>
  );
}

export function ReturnSteps() {
  return (
    <>
      <li>
        <h2>Make sure the game is closed</h2>
        <p>Force stop the game again before replacing the file (Settings › Apps › the game › <b>Force stop</b>).</p>
      </li>
      <li>
        <h2>Put the new file back in the same folder</h2>
        <p>
          Move the downloaded file into <b>Android › data › com.sybogames… › files › enc</b> and replace the old <b>profile</b>.
          Use the same method you used to copy it out: computer, file manager or Shizuku.
        </p>
        <p className="tip">
          The name must be exactly <b>profile</b>, with no extension. If your browser saved it as <b>profile (1)</b> or <b>profile.bin</b>, rename it first.
        </p>
      </li>
      <li>
        <h2>Open the game</h2>
        <p>Your changes should show up. If the game has a cloud save linked, it may replace them with the online copy.</p>
      </li>
    </>
  );
}
