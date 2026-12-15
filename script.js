    const progress = document.querySelector('.progress');
    const updateProgress = () => { const max = document.documentElement.scrollHeight - innerHeight; progress.style.width = `${max > 0 ? scrollY / max * 100 : 0}%`; };
    addEventListener('scroll', updateProgress, {passive:true}); updateProgress();
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) { entry.target.classList.add('is-visible'); observer.unobserve(entry.target); } }), {threshold:.12, rootMargin:'0px 0px -30px 0px'});
      revealItems.forEach(item => observer.observe(item));
    } else revealItems.forEach(item => item.classList.add('is-visible'));
