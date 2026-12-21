
function setupVideoSliders() {
    const collections =
      document.querySelectorAll<HTMLElement>(".video-collection")
  
    collections.forEach((collection) => {
      const slider =
        collection.querySelector<HTMLElement>(".video-slider")
  
      const prevButton =
        collection.querySelector<HTMLButtonElement>(".video-slider-prev")
  
      const nextButton =
        collection.querySelector<HTMLButtonElement>(".video-slider-next")
  
      if (!slider || !prevButton || !nextButton) return
  
      if (collection.dataset.sliderInitialized === "true") return
      collection.dataset.sliderInitialized = "true"
  
      function getScrollDistance() {
        const card = slider!.querySelector<HTMLElement>(
          ".video-thumbnail-card"
        )
  
        if (!card) return slider!.clientWidth
  
        const gap =
          parseFloat(getComputedStyle(slider!).columnGap) || 0
  
        return card.getBoundingClientRect().width + gap
      }
  
      function updateButtons() {
        const maxScroll =
          slider!.scrollWidth - slider!.clientWidth
  
        prevButton!.disabled = slider!.scrollLeft <= 2
  
        nextButton!.disabled =
          slider!.scrollLeft >= maxScroll - 2
      }
  
      function scrollPrevious() {
        slider!.scrollBy({
          left: -getScrollDistance(),
          behavior: "smooth",
        })
      }
  
      function scrollNext() {
        slider!.scrollBy({
          left: getScrollDistance(),
          behavior: "smooth",
        })
      }
  
      prevButton.addEventListener("click", scrollPrevious)
      nextButton.addEventListener("click", scrollNext)
      slider.addEventListener("scroll", updateButtons, {
        passive: true,
      })
  
      const resizeObserver = new ResizeObserver(updateButtons)
      resizeObserver.observe(slider)
  
      updateButtons()
  
      window.addCleanup(() => {
        prevButton.removeEventListener("click", scrollPrevious)
        nextButton.removeEventListener("click", scrollNext)
        slider.removeEventListener("scroll", updateButtons)
        resizeObserver.disconnect()
        delete collection.dataset.sliderInitialized
      })
    })
  }
  
  document.addEventListener("nav", setupVideoSliders)
  document.addEventListener("render", setupVideoSliders)
  