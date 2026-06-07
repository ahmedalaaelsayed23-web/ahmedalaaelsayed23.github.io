// كود لجميع الصفحات المحمية
function protectRoute() {
    const userToken = localStorage.getItem('token');

    if (!userToken) {
        window.location.href = '/sigin.html';
    }
}
protectRoute();
window.addEventListener("storage", function (event) {

    if (event.key === "logout") {
        window.location.href = "/sigin.html";
    }

    if (event.key === "token" && event.newValue) {
        checkAuth();
    }
});

//  ======== الريفيورز ============
document.addEventListener("DOMContentLoaded", async function () {
    await loadReviewsCards(); 
});

async function loadReviewsCards() {
    const cardsContainer = document.querySelector(".cards");
    try {
        const response = await fetch("https://renova.runasp.net/api/Reviews");
        if (!response.ok) throw new Error("Failed to fetch reviews");
        const reviews = await response.json();

        cardsContainer.innerHTML = "";

        reviews.forEach(review => {
            console.log(review);

            const starHtml = Array.from({ length: 5 }, (_, i) =>
                `<i class="fa${i < review.rating ? '-solid filled' : '-regular'} fa-star"></i>`
            ).join('');

            const card = `
                <div class="card">
                    <img src="/images/Frame 36 (1).svg" alt="" />
                    <div>
                        <b>${review.first_Name} ${review.last_Name}</b><br>
                        <small>${review.email}</small>
                        <div class="stars" data-rating="${review.stars}">
                            ${starHtml}
                        </div>
                        <p>${review.review}</p>
                        
                    </div>
                </div>
            `;
            cardsContainer.insertAdjacentHTML("beforeend", card);
        });

        cardsContainer.querySelectorAll('.stars').forEach(starContainer => {
            const rating = parseInt(starContainer.dataset.rating);
            const stars = starContainer.querySelectorAll('i');

            stars.forEach((star, index) => {
                if (index < rating) {
                    star.classList.add('fa-solid', 'filled');
                    star.classList.remove('fa-regular');
                } else {
                    star.classList.remove('fa-solid', 'filled');
                    star.classList.add('fa-regular');
                }
            });
        });

    } catch (err) {
        console.error(err);
        cardsContainer.innerHTML = "<p>Failed to load reviews</p>";
    }
}

// --------------السيرش------------
const searchInput = document.getElementById("searchInput");
searchInput.addEventListener("input", async function () {
    const stars = parseInt(this.value); 

    if (!stars) {
        loadReviewsCards();
        return;
    }

    if (stars < 1 || stars > 5) {
        return;
    }

    try {
        const response = await fetch(`https://renova.runasp.net/api/Reviews/filterByStars?stars=${stars}`);
        if (!response.ok) throw new Error("Failed");

        const reviews = await response.json();
        renderReviews(reviews);

    } catch (err) {
        console.error(err);
    }
});

function renderReviews(reviews) {
    const cardsContainer = document.querySelector(".cards");
    cardsContainer.innerHTML = "";

    reviews.forEach(review => {
        const starHtml = Array.from({ length: 5 }, (_, i) =>
            `<i class="fa${i < review.stars ? '-solid filled' : '-regular'} fa-star"></i>`
        ).join('');

        const card = `
            <div class="card">
                <img src="/images/Frame 36 (1).svg" alt="" />
                <div>
                    <b>${review.first_Name} ${review.last_Name}</b><br>
                    <small>${review.email}</small>
                    <div class="stars">
                        ${starHtml}
                    </div>
                    <p>${review.review}</p>
                    // <div class="time">${review.time}</div>
                    
                </div>
            </div>
        `;
        cardsContainer.insertAdjacentHTML("beforeend", card);
    });
}

// <div class="time">Warehouse:Shorouk<br></div>