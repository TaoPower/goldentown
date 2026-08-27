document.addEventListener('DOMContentLoaded', () => {
    // 1. Accordion Toggle
    const accordionHeaders = document.querySelectorAll('.accordion-header');
    accordionHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const isOpen = item.classList.contains('active');

            // Close siblings in same category
            const container = item.parentElement;
            container.querySelectorAll('.accordion-item').forEach(i => i.classList.remove('active'));

            if (!isOpen) {
                item.classList.add('active');
            }
        });
    });

    // 2. Search & Category Filter
    const searchInput = document.getElementById('rule-search');
    const filterButtons = document.querySelectorAll('[data-rule-filter]');
    const ruleItems = document.querySelectorAll('.accordion-item');

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            const query = e.target.value.toLowerCase().trim();
            filterRules(query, getActiveCategory());
        });
    }

    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const cat = btn.getAttribute('data-rule-filter');
            const query = searchInput ? searchInput.value.toLowerCase().trim() : '';
            filterRules(query, cat);
        });
    });

    function getActiveCategory() {
        const activeBtn = document.querySelector('[data-rule-filter].active');
        return activeBtn ? activeBtn.getAttribute('data-rule-filter') : 'all';
    }

    function filterRules(query, category) {
        ruleItems.forEach(item => {
            const itemCat = item.getAttribute('data-category');
            const title = item.querySelector('.accordion-header').textContent.toLowerCase();
            const content = item.querySelector('.accordion-content').textContent.toLowerCase();

            const matchesCategory = (category === 'all' || itemCat === category);
            const matchesSearch = (title.includes(query) || content.includes(query));

            if (matchesCategory && matchesSearch) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
});
