// =====================================================================
// Lab 6: JavaScript events and cookies — Like / Dislike with comments
// =====================================================================
// Cookies used:
//   vote      -> "like" or "dislike"   (stops a user from voting twice)
//   comment   -> the user's comment    (stops a user from commenting twice)
//   likes     -> like counter
//   dislikes  -> dislike counter
// Note: GitHub Pages is static (no server), so the counters live in this
// browser's cookies. Each visitor sees their own copy of the counts.

// ---------------- Cookie helpers ----------------
function setCookie(name, value, days = 365) {
    const expires = new Date(Date.now() + days * 864e5).toUTCString();
    document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/; SameSite=Lax`;
}

function getCookie(name) {
    const pair = document.cookie
        .split("; ")
        .find(item => item.startsWith(name + "="));
    return pair ? decodeURIComponent(pair.split("=").slice(1).join("=")) : null;
}

function deleteCookie(name) {
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

// ---------------- Elements ----------------
const likeBtn = document.getElementById("like-btn");
const dislikeBtn = document.getElementById("dislike-btn");
const likeCount = document.getElementById("like-count");
const dislikeCount = document.getElementById("dislike-count");
const voteStatus = document.getElementById("vote-status");
const commentForm = document.getElementById("comment-form");
const commentInput = document.getElementById("comment-input");
const submitBtn = document.getElementById("submit-btn");
const commentsList = document.getElementById("comments-list");
const resetBtn = document.getElementById("reset-btn");
const resetMessage = document.getElementById("reset-message");

// ---------------- Step 2: initial state (read from cookies) ----------------
let likes = parseInt(getCookie("likes")) || 0;
let dislikes = parseInt(getCookie("dislikes")) || 0;
let comments = [];
const savedComment = getCookie("comment");
if (savedComment) comments.push(savedComment);

// ---------------- Update the UI from the current state ----------------
function updateUI() {
    likeCount.textContent = likes;
    dislikeCount.textContent = dislikes;

    const vote = getCookie("vote");
    likeBtn.disabled = dislikeBtn.disabled = vote !== null;
    likeBtn.classList.toggle("chosen", vote === "like");
    dislikeBtn.classList.toggle("chosen", vote === "dislike");
    voteStatus.textContent = vote ? `You voted "${vote}". You can only vote once.` : "";

    const hasCommented = getCookie("comment") !== null;
    commentInput.disabled = submitBtn.disabled = hasCommented;
    commentInput.placeholder = hasCommented
        ? "You already left a comment."
        : "Leave a comment with your vote...";

    // Rebuild the comments list with the DOM API
    commentsList.innerHTML = "";
    if (comments.length === 0) {
        const li = document.createElement("li");
        li.className = "empty";
        li.textContent = "No comments yet.";
        commentsList.appendChild(li);
    } else {
        comments.forEach(text => {
            const li = document.createElement("li");
            li.textContent = text;          // textContent keeps user input safe
            commentsList.appendChild(li);
        });
    }
}

// ---------------- Step 3: Like / Dislike clicks ----------------
function vote(type, button) {
    if (getCookie("vote")) return;          // already voted -> do nothing

    if (type === "like") {
        likes++;
        setCookie("likes", likes);
    } else {
        dislikes++;
        setCookie("dislikes", dislikes);
    }
    setCookie("vote", type);                // remember the vote

    button.classList.add("pop");            // optional animation
    button.addEventListener("animationend", () => button.classList.remove("pop"), { once: true });
    resetMessage.textContent = "";
    updateUI();
}

likeBtn.addEventListener("click", () => vote("like", likeBtn));
dislikeBtn.addEventListener("click", () => vote("dislike", dislikeBtn));

// ---------------- Step 4: Comment submission ----------------
commentForm.addEventListener("submit", event => {
    event.preventDefault();                 // don't reload the page
    const text = commentInput.value.trim();
    if (text === "" || getCookie("comment")) return;

    comments.push(text);
    setCookie("comment", text);             // block a second comment
    commentInput.value = "";                // clear the input
    resetMessage.textContent = "";
    updateUI();
});

// ---------------- Step 5: Reset ----------------
resetBtn.addEventListener("click", () => {
    const vote = getCookie("vote");

    // Take back this user's vote from the counter
    if (vote === "like" && likes > 0) likes--;
    if (vote === "dislike" && dislikes > 0) dislikes--;
    setCookie("likes", likes);
    setCookie("dislikes", dislikes);

    deleteCookie("vote");
    deleteCookie("comment");
    comments = [];

    updateUI();
    resetMessage.textContent = "Your vote and comment were reset. You can vote again.";  // optional confirmation
});

// ---------------- Step 6: apply saved state on page load ----------------
updateUI();
