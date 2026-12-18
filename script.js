/* CILEX — présentation officielle : durée totale exacte 4 minutes */
const slidesContainer = document.getElementById("presentation");
const progressBar = document.getElementById("progressBar");
const timeLabel = document.getElementById("timeLabel");
const playButton = document.getElementById("playButton");
const previousButton = document.getElementById("previousButton");
const nextButton = document.getElementById("nextButton");
const startButton = document.getElementById("startButton");
const fullscreenButton = document.getElementById("fullscreenButton");
const recordButton = document.getElementById("recordButton");
const soundToggle = document.getElementById("soundToggle");
const introOverlay = document.getElementById("introOverlay");
const recordIndicator = document.getElementById("recordIndicator");
const backgroundMusic = document.getElementById("backgroundMusic");

const MEMBERS = [
  { name: "Nom du président", role: "Président", photo: "assets/membre-01.jpg" },
  { name: "Nom du membre 02", role: "Vice-président", photo: "assets/membre-02.jpg" },
  { name: "Nom du membre 03", role: "Secrétaire général", photo: "assets/membre-03.jpg" },
  { name: "Nom du membre 04", role: "Secrétaire adjoint", photo: "assets/membre-04.jpg" },
  { name: "Nom du membre 05", role: "Trésorier", photo: "assets/membre-05.jpg" },
  { name: "Nom du membre 06", role: "HTML", photo: "assets/membre-06.jpg" },
  { name: "Nom du membre 07", role: "CSS", photo: "assets/membre-07.jpg" },
  { name: "Nom du membre 08", role: "JavaScript", photo: "assets/membre-08.jpg" },
  { name: "Nom du membre 09", role: "Informatique", photo: "assets/membre-09.jpg" },
  { name: "Nom du membre 10", role: "Communication", photo: "assets/membre-10.jpg" },
  { name: "Nom du membre 11", role: "Formation", photo: "assets/membre-11.jpg" },
  { name: "Nom du membre 12", role: "Maintenance", photo: "assets/membre-12.jpg" },
  { name: "Nom du membre 13", role: "Multimédia", photo: "assets/membre-13.jpg" },
  { name: "Nom du membre 14", role: "Membre actif", photo: "assets/membre-14.jpg" },
  { name: "Nom du membre 15", role: "Membre actif", photo: "assets/membre-15.jpg" }
];

const MEMBER_SECONDS = 3;
const membersIntro = [...document.querySelectorAll('.slide[data-title="Notre équipe"]')][0];
const finalSlide = [...document.querySelectorAll(".slide")].find(s => s.classList.contains("final-slide"));

function createMemberSlides() {
  MEMBERS.forEach((member, i) => {
    const slide = document.createElement("section");
    slide.className = "slide member-profile-slide";
    slide.dataset.duration = String(MEMBER_SECONDS);
    slide.dataset.title = member.name;
    slide.innerHTML = `
      <div class="profile-layout">
        <div class="profile-photo">
          <img src="${member.photo}" alt="Portrait de ${member.name}"
            onerror="this.parentElement.classList.add('photo-placeholder');this.style.display='none'">
          <span>MEMBRE ${String(i + 1).padStart(2, "0")}</span>
        </div>
        <div class="profile-copy">
          <p class="eyebrow">MEMBRE DU CILEX • ${String(i + 1).padStart(2, "0")} / ${MEMBERS.length}</p>
          <h2>${member.name}</h2>
          <p class="section-lead">${member.role}</p>
        </div>
      </div>`;
    slidesContainer.insertBefore(slide, finalSlide);
  });
}
createMemberSlides();

let slides = [...document.querySelectorAll(".slide")];
const slideDurations = slides.map(s => Number(s.dataset.duration || 0));
const TOTAL_SECONDS = slideDurations.reduce((a, b) => a + b, 0);
let currentSlide = 0, elapsedInSlide = 0, totalElapsed = 0;
let playing = false, animationFrame = null, lastFrameTime = 0;
let soundEnabled = true, recorder = null, recordedChunks = [], recordingStream = null;

function formatTime(seconds) {
  const n = Math.max(0, Math.floor(seconds));
  return `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;
}
function elapsedBefore(index) {
  return slideDurations.slice(0, index).reduce((a, b) => a + b, 0);
}
function updateProgress() {
  progressBar.style.width = `${Math.min(100, totalElapsed / TOTAL_SECONDS * 100)}%`;
  timeLabel.textContent = `${formatTime(totalElapsed)} / 04:00`;
}
function showSlide(index) {
  currentSlide = Math.max(0, Math.min(slides.length - 1, index));
  slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
  elapsedInSlide = 0;
  totalElapsed = elapsedBefore(currentSlide);
  updateProgress();
}
function pausePresentation() {
  playing = false;
  playButton.textContent = "▶";
  if (animationFrame) cancelAnimationFrame(animationFrame);
  animationFrame = null;
  if (backgroundMusic) backgroundMusic.pause();
}
async function playPresentation() {
  if (currentSlide === slides.length - 1 && totalElapsed >= TOTAL_SECONDS) showSlide(0);
  if (playing) return;
  playing = true;
  playButton.textContent = "Ⅱ";
  if (soundEnabled && backgroundMusic) {
    try { await backgroundMusic.play(); } catch (e) { console.info("Le navigateur attend une action pour lancer le son."); }
  }
  lastFrameTime = performance.now();
  animationFrame = requestAnimationFrame(tick);
}
function tick(now) {
  if (!playing) return;
  const delta = Math.min((now - lastFrameTime) / 1000, 0.25);
  lastFrameTime = now;
  elapsedInSlide += delta;
  totalElapsed += delta;
  if (elapsedInSlide >= slideDurations[currentSlide]) {
    if (currentSlide < slides.length - 1) {
      currentSlide++;
      slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
      elapsedInSlide = 0;
    } else {
      totalElapsed = TOTAL_SECONDS;
      updateProgress();
      pausePresentation();
      return;
    }
  }
  updateProgress();
  animationFrame = requestAnimationFrame(tick);
}
function goNext() { pausePresentation(); showSlide(currentSlide < slides.length - 1 ? currentSlide + 1 : 0); }
function goPrevious() { pausePresentation(); showSlide(currentSlide > 0 ? currentSlide - 1 : slides.length - 1); }
function togglePlayback() { playing ? pausePresentation() : playPresentation(); }
function toggleSound() {
  soundEnabled = !soundEnabled;
  soundToggle.textContent = soundEnabled ? "♫" : "×";
  soundToggle.setAttribute("aria-label", soundEnabled ? "Couper le son" : "Activer le son");
  if (!soundEnabled && backgroundMusic) backgroundMusic.pause();
  else if (soundEnabled && playing) backgroundMusic.play().catch(() => {});
}
async function toggleFullscreen() {
  try {
    if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
    else await document.exitFullscreen();
  } catch (e) { console.warn("Plein écran non disponible."); }
}
async function toggleRecording() {
  if (recorder && recorder.state === "recording") { recorder.stop(); return; }
  if (!navigator.mediaDevices?.getDisplayMedia) {
    alert("L'enregistrement d'écran n'est pas pris en charge par ce navigateur.");
    return;
  }
  try {
    recordingStream = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9") ? "video/webm;codecs=vp9" : "video/webm";
    recorder = new MediaRecorder(new MediaStream([...recordingStream.getTracks()]), { mimeType });
    recordedChunks = [];
    recorder.ondataavailable = e => { if (e.data?.size) recordedChunks.push(e.data); };
    recorder.onstop = saveRecording;
    recorder.start(1000);
    recordIndicator.style.display = "block";
    recordButton.textContent = "■ Arrêter l'enregistrement";
    recordingStream.getVideoTracks()[0].addEventListener("ended", () => {
      if (recorder?.state === "recording") recorder.stop();
    });
  } catch (e) { console.warn("Enregistrement annulé ou refusé."); }
}
function saveRecording() {
  const blob = new Blob(recordedChunks, { type: "video/webm" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = "CILEX-presentation.webm"; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
  recordingStream?.getTracks().forEach(t => t.stop());
  recordingStream = null; recorder = null;
  recordIndicator.style.display = "none";
  recordButton.textContent = "● Enregistrer la vidéo";
}
function beginPresentation() {
  introOverlay?.classList.add("hidden");
  showSlide(0);
  playPresentation();
}
function handleKeyboard(e) {
  if (e.key === "ArrowRight" || e.key === " ") { e.preventDefault(); goNext(); }
  if (e.key === "ArrowLeft") goPrevious();
  if (e.key.toLowerCase() === "p") togglePlayback();
  if (e.key.toLowerCase() === "f") toggleFullscreen();
  if (e.key.toLowerCase() === "m") toggleSound();
}
startButton.addEventListener("click", beginPresentation);
playButton.addEventListener("click", togglePlayback);
nextButton.addEventListener("click", goNext);
previousButton.addEventListener("click", goPrevious);
fullscreenButton.addEventListener("click", toggleFullscreen);
recordButton.addEventListener("click", toggleRecording);
soundToggle.addEventListener("click", toggleSound);
document.addEventListener("keydown", handleKeyboard);
document.addEventListener("visibilitychange", () => { if (document.hidden) pausePresentation(); });
window.addEventListener("pagehide", pausePresentation);
showSlide(0);

window.CILEXPresentation = {
  restart() { pausePresentation(); showSlide(0); playPresentation(); },
  pause: pausePresentation, play: playPresentation, next: goNext, previous: goPrevious,
  duration: TOTAL_SECONDS, members: MEMBERS
};
