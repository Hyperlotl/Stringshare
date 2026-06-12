    const uploadedHTML = document.getElementById("upload");
    const uploadButton = document.getElementById("uploadButton");
    const display = document.getElementById("display");

    uploadButton.onclick = () => {
      console.log("hi");
      uploadedHTML.click();
    };

    let uploadedContent = "";

    function compressString(input) {
      const compressed = pako.gzip(input);

      let binary = "";
      for (let i = 0; i < compressed.length; i++) {
        binary += String.fromCharCode(compressed[i]);
      }

      return btoa(binary);
    }

    function decompressString(base64Input) {
      const binary = atob(base64Input);

      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      return pako.ungzip(bytes, { to: "string" });
    }

    uploadedHTML.onchange = () => {
      display.innerHTML = "<p>Uploading HTML. Please wait...</p>";

      const file = uploadedHTML.files[0];
      if (!file) return;

      const reader = new FileReader();

      reader.onload = (e) => {
        const htmlContent = LZString.compressToEncodedURIComponent(e.target.result);
        console.log(htmlContent.length);

        location.hash = htmlContent;

        let previewBtn = document.createElement("button");
        previewBtn.onclick = renderStoredHTML;
        previewBtn.id = "preview";
        previewBtn.textContent = "preview uploaded HTML";

        navigator.clipboard.writeText(window.location.href)
          .then(() => console.log("URL copied!"))
          .catch(err => {
            console.error("Clipboard error:", err);
          });

        display.innerHTML = "<p>HTML successfully uploaded! Link copied to clipboard.</p>";
        display.appendChild(previewBtn);
      };

      reader.onerror = () => {
        display.innerHTML = "<p>Error reading file.</p>";
      };

      reader.readAsText(file);
    };

    function renderStoredHTML() {
      const hash = window.location.hash;

      if (hash.length > 1) {
        const compressed = hash.slice(1);
        const htmlContent = LZString.decompressFromEncodedURIComponent(compressed);

        display.innerHTML = "<p>loading...</p>";

        const frame = document.createElement("iframe");
        frame.srcdoc = htmlContent;

        display.appendChild(frame);
      }
    }

    window.onload = function () {
      renderStoredHTML();
    };