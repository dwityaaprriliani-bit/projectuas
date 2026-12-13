
document.addEventListener("DOMContentLoaded", function () {

    // MENU NAVIGASI
    const menuButton = document.querySelector(".menu-toggle");
    const nav = document.querySelector(".nav");

    if (menuButton && nav) {
        menuButton.addEventListener("click", function () {
            nav.classList.toggle("open");
        });
    }

    // TANGGAL BOOKING MINIMAL HARI INI
    const dateInput = document.getElementById("date");

    if (dateInput) {
        const today = new Date();

        const localToday = new Date(
            today.getTime() - today.getTimezoneOffset() * 60000
        ).toISOString().split("T")[0];

        dateInput.min = localToday;
    }

    // OBJECT DAFTAR HARGA
    const priceList = {
        "Classic Haircut": 35000,
        "Fade Haircut": 45000,
        "Kids Haircut": 30000,
        "Hair Wash": 20000,
        "Haircut + Wash": 55000,
        "Beard Trim": 25000
    };

    const bookingForm = document.getElementById("bookingForm");
    const historyContainer = document.getElementById("bookingHistory");

    // FUNCTION FORMAT RUPIAH
    function formatRupiah(number) {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0
        }).format(number);
    }

    // MENGAMBIL DATA DARI LOCALSTORAGE
    function getBookings() {
        return JSON.parse(
            localStorage.getItem("pinkcutBookings") || "[]"
        );
    }

    // MENCEGAH INPUT DIBACA SEBAGAI HTML
    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (char) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#039;"
            }[char];
        });
    }

    // MENAMPILKAN RIWAYAT BOOKING
    function renderHistory() {

        if (!historyContainer) return;

        const bookings = getBookings();

        if (bookings.length === 0) {
            historyContainer.innerHTML =
                '<p class="muted">Belum ada pemesanan.</p>';
            return;
        }

        historyContainer.innerHTML = bookings.slice().reverse().map(item => `
            <article class="history-item">
                <strong>
                    ${escapeHTML(item.name)} ·
                    ${escapeHTML(item.service)}
                </strong>

                <span>
                    ${escapeHTML(item.date)}
                    pukul ${escapeHTML(item.time)}
                </span>

                <span>
                    Barber: ${escapeHTML(item.barber)}
                    · ${formatRupiah(item.price)}
                </span>

                <span>Status: Menunggu konfirmasi</span>
            </article>
        `).join("");
    }

    // FORM PEMESANAN
    if (bookingForm) {

        renderHistory();

        bookingForm.addEventListener("submit", function (event) {

            event.preventDefault();

            if (!bookingForm.checkValidity()) {
                bookingForm.reportValidity();
                return;
            }

            const formData = new FormData(bookingForm);

            const service = formData.get("service");

            // OBJECT DATA PEMESANAN
            const booking = {
                id: Date.now(),
                name: formData.get("customerName").trim(),
                phone: formData.get("phone").trim(),
                service: service,
                barber: formData.get("barber"),
                date: formData.get("date"),
                time: formData.get("time"),
                notes: formData.get("notes").trim(),
                price: priceList[service]
            };

            const bookings = getBookings();

            // MENAMBAHKAN DATA
            bookings.push(booking);

            // MENYIMPAN DATA
            localStorage.setItem(
                "pinkcutBookings",
                JSON.stringify(bookings)
            );

            document.getElementById("formMessage").textContent =
                "Booking berhasil disimpan! Terima kasih telah memilih PinkCut.";

            bookingForm.reset();

            renderHistory();
        });
    }

    // MENGHAPUS RIWAYAT
    const clearButton = document.getElementById("clearHistory");

    if (clearButton) {

        clearButton.addEventListener("click", function () {

            if (confirm("Yakin ingin menghapus semua riwayat booking?")) {

                localStorage.removeItem("pinkcutBookings");

                renderHistory();
            }
        });
    }

    // PILIH LAYANAN DARI HALAMAN LAYANAN
    document.querySelectorAll(".choose-service").forEach(button => {

        button.addEventListener("click", function () {

            localStorage.setItem(
                "pinkcutSelectedService",
                this.dataset.service
            );

            window.location.href = "booking.html";
        });
    });

    // MENGISI OTOMATIS LAYANAN PILIHAN
    const serviceSelect = document.getElementById("service");

    if (serviceSelect) {

        const selected = localStorage.getItem(
            "pinkcutSelectedService"
        );

        if (selected && priceList[selected]) {
            serviceSelect.value = selected;
        }

        localStorage.removeItem("pinkcutSelectedService");
    }

});


// JQUERY UNTUK PENCARIAN DAN FILTER LAYANAN
if (window.jQuery) {

    $(function () {

        function filterServices() {

            const keyword = ($("#searchService").val() || "").toLowerCase();

            const category = $("#categoryFilter").val();

            let visibleCount = 0;

            $(".service-card").each(function () {

                const card = $(this);

                const matchesText =
                    card.data("name").includes(keyword) ||
                    card.find("p").text().toLowerCase().includes(keyword);

                const matchesCategory =
                    category === "all" ||
                    card.data("category") === category;

                const show = matchesText && matchesCategory;

                card.toggle(show);

                if (show) {
                    visibleCount++;
                }
            });

            $("#emptyState").prop("hidden", visibleCount !== 0);
        }

        $("#searchService, #categoryFilter").on(
            "input change",
            filterServices
        );

    });

}
