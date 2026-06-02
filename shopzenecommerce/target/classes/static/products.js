// ShopZen – Products JS (products.js)

document.addEventListener('DOMContentLoaded', () => {
    const catItems = document.querySelectorAll('.cat-item');
    const cards = document.querySelectorAll('.product-card');
    const priceRange = document.getElementById('priceRange');
    const priceVal = document.getElementById('priceVal');
    const sortSelect = document.getElementById('sortSelect');
    const onlyDiscounted = document.getElementById('onlyDiscounted');
    const onlyFresh = document.getElementById('onlyFresh');
    const catTitle = document.getElementById('catTitle');
    const productCount = document.getElementById('productCount');
    const searchBar = document.getElementById('searchBar');

    let currentCat = 'all';

    catItems.forEach(item => {
        item.addEventListener('click', () => {
            catItems.forEach(c => c.classList.remove('active'));
            item.classList.add('active');
            currentCat = item.dataset.cat;
            catTitle.textContent = item.textContent.trim();
            applyFilters();
        });
    });

    if (priceRange) {
        priceRange.addEventListener('input', () => {
            priceVal.textContent = `₹${priceRange.value}`;
            applyFilters();
        });
    }

    if (sortSelect) sortSelect.addEventListener('change', applyFilters);
    if (onlyDiscounted) onlyDiscounted.addEventListener('change', applyFilters);
    if (onlyFresh) onlyFresh.addEventListener('change', applyFilters);
    if (searchBar) searchBar.addEventListener('input', applyFilters);

    function applyFilters() {
        const maxPrice = priceRange ? parseInt(priceRange.value) : 9999;
        const discountOnly = onlyDiscounted ? onlyDiscounted.checked : false;
        const freshOnly = onlyFresh ? onlyFresh.checked : false;
        const query = searchBar ? searchBar.value.toLowerCase() : '';

        let visible = [];

        cards.forEach(card => {
            const cat = card.dataset.cat;
            const price = parseInt(card.dataset.price);
            const discount = parseInt(card.dataset.discount);
            const name = card.querySelector('.product-name')?.textContent.toLowerCase() || '';
            const badge = card.querySelector('.product-badge');
            const isFresh = badge && badge.classList.contains('fresh-badge');

            let show = true;
            if (currentCat !== 'all' && cat !== currentCat) show = false;
            if (price > maxPrice) show = false;
            if (discountOnly && discount === 0) show = false;
            if (freshOnly && !isFresh) show = false;
            if (query && !name.includes(query)) show = false;

            card.style.display = show ? '' : 'none';
            if (show) visible.push(card);
        });

        const grid = document.getElementById('productsGrid');
        const sortVal = sortSelect ? sortSelect.value : 'default';
        if (sortVal !== 'default' && grid) {
            visible.sort((a, b) => {
                const pa = parseInt(a.dataset.price), pb = parseInt(b.dataset.price);
                const da = parseInt(a.dataset.discount), db = parseInt(b.dataset.discount);
                if (sortVal === 'price-asc') return pa - pb;
                if (sortVal === 'price-desc') return pb - pa;
                if (sortVal === 'discount') return db - da;
                return 0;
            });
            visible.forEach(card => grid.appendChild(card));
        }

        if (productCount) productCount.textContent = `Showing ${visible.length} item${visible.length !== 1 ? 's' : ''}`;
    }

    const params = new URLSearchParams(window.location.search);
    const catParam = params.get('cat');
    if (catParam) {
        const targetCat = document.querySelector(`.cat-item[data-cat="${catParam}"]`);
        if (targetCat) targetCat.click();
    }
});