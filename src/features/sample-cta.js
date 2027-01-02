// Hero "Try the free sample" buttons load the sample into the workbench and build it in one click.
for (const link of document.querySelectorAll("[data-run-sample]")) {
  link.addEventListener("click", () => {
    const workbench = document.querySelector(`[data-workbench="${link.dataset.runSample}"]`);
    const sample = workbench?.querySelector("[data-sample]");
    if (!sample) return;
    window.setTimeout(() => sample.click(), 0);
  });
}
