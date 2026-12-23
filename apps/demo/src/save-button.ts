/** Creates a button that downloads the picture as it is at the moment of the click. */
export function createSaveButton(fileName: string, getSvg: () => string): HTMLButtonElement {
  const button = document.createElement("button");
  button.id = "save-button";
  button.textContent = "Save SVG";

  button.addEventListener("click", () => {
    const url = URL.createObjectURL(new Blob([getSvg()], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    link.click();
    // The browser may start reading the file some time after the click.
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  });

  return button;
}
