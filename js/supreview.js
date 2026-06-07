// كود لجميع الصفحات المحمية
function protectRoute() {
    const userToken = localStorage.getItem('token');

    if (!userToken) {
        // لو مش مسجل، ممنوع يدخل هنا، وديه للـ Login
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

//  ========== رسم الكارت ===========
document.addEventListener("DOMContentLoaded", async function () {

    await renderReviewsChart();   
    activateStars();          
    await loadReviewsCards();     

});
// =============================
//  1) تفعيل شكل النجوم في الكروت
// =============================
function activateStars() {

    document.querySelectorAll('.stars').forEach(starContainer => {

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
}

// =============================
async function renderReviewsChart() {

    try {
        const [
            oneStar,
            twoStar,
            threeStar,
            fourStar,
            fiveStar
        ] = await Promise.all([

            fetch("https://renova.runasp.net/api/Reviews/one-star").then(r => r.json()),
            fetch("https://renova.runasp.net/api/Reviews/two-star").then(r => r.json()),
            fetch("https://renova.runasp.net/api/Reviews/three-star").then(r => r.json()),
            fetch("https://renova.runasp.net/api/Reviews/four-star").then(r => r.json()),
            fetch("https://renova.runasp.net/api/Reviews/five-star").then(r => r.json())

        ]);

        const starCounts = [
            Array.isArray(oneStar) ? oneStar.length : oneStar,
            Array.isArray(twoStar) ? twoStar.length : twoStar,
            Array.isArray(threeStar) ? threeStar.length : threeStar,
            Array.isArray(fourStar) ? fourStar.length : fourStar,
            Array.isArray(fiveStar) ? fiveStar.length : fiveStar
        ];

        createChart(starCounts);

    }
    catch (error) {
        console.error("Error loading reviews data:", error);
    }
}
// =============================
function createChart(starCounts) {

    const ctx = document.getElementById('reviewChart').getContext('2d');

    new Chart(ctx, {
        type: 'bar',

        data: {
            labels: ['', '1★', '2★', '3★', '4★', '5★', ''],
            
            datasets: [{
                data: [null, ...starCounts, null],
                backgroundColor: [
                    'transparent',
                    '#537FF1',
                    '#FFAE4C',
                    '#3CC3DF',
                    '#FF928A',
                    '#8979FF',
                    'transparent'
                ],
                categoryPercentage: 1,
                barPercentage: 1
            }]
        },

        options: {

            responsive: true,
            maintainAspectRatio: false,

            plugins: {

                legend: { display: false },

                // ================= TOOLTIP =================
                tooltip: {
                    enabled: true,
                    displayColors: false,

                    callbacks: {
                        title: function (context) {
                            return ""; 
                        },
                        label: function (context) {
                            return ` ${context.parsed.y} Stars`;
                        }
                    }
                },

                // ================= DATA LABELS =================
                datalabels: {
                    color: '#000000',
                    anchor: 'center',
                    align: 'center',
                    font: {
                        weight: 'bold',
                        size: 12
                    },
                    formatter: function (value) {
                        return value;
                    }
                }
            },

            scales: {
                y: {
                    beginAtZero: true,
                    max: 12,
                    ticks: {
                        stepSize: 2,
                        display: true,
                        callback: function (value) {
                            return value;
                        }
                    },
                    grid: { borderDash: [5, 5] }
                }
            }
        },
        plugins: [ChartDataLabels]
    });
}


const REVIEWS_LIMIT = 4; 
async function loadReviewsCards() {
    const cardsContainer = document.querySelector(".cards");
    try {
        const response = await fetch("https://renova.runasp.net/api/Reviews");
        if (!response.ok) throw new Error("Failed to fetch reviews");
        const reviews = await response.json();

        cardsContainer.innerHTML = "";

        reviews.slice(0, REVIEWS_LIMIT).forEach(review => {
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

        activateStars(); 
    } catch (err) {
        console.error(err);
        cardsContainer.innerHTML = "<p>Failed to load reviews</p>";
    }
}
// --------------- السيرش  -------------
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
                    <div class="time">${review.time}</div>
                </div>
            </div>
        `;

        cardsContainer.insertAdjacentHTML("beforeend", card);
    });

    activateStars();
}

// <div class="time">Warehouse:Shorouk<br></div>