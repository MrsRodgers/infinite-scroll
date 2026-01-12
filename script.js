//html elements
const errorOverlay = document.getElementById("error-overlay");
const closeButton = document.getElementById("error-button");
const errorMessage = document.getElementById("error-message");
const popup = document.getElementById("popup");
const imageContainer = document.getElementById("image-container");
const loader = document.getElementById("loading-container");

//variables
let page = 0;
let photosArray = [];
let imagesLoaded = 0;
let totalImages = 0;
let ready = false;
const imageApi = (num) => `https://picsum.photos/v2/list?page=${num}&limit=30`;

//helpers
/**
 * Set loading for loader component
 * @param {boolean} value;
 * @returns {void}
 */
function setLoading(value) {
  loader.hidden = !value;
}

/**
 * Helper function to set HTML element attributes
 * @param {HTMLElement} element - the element to add the attributes to.
 * @param {{[key:string]: [value:string]}} attributes - the attribute(key) and values(value) to apply.
 * @returns {void}
 */
function setElementAtrributes(element, attributes) {
  for (const key in attributes) {
    element.setAttribute(key, attributes[key]);
  }
}

/**
 * Hide the error popup.
 * Removes previous error text and sets popup hidden attributes to true.
 * @returns {void}
 */
function hidePopup() {
  errorMessage.textContent = "";
  errorOverlay.hidden = true;
  popup.hidden = true;
}

/**
 * Creates the link and img elements for displaying the infinite scroll photos.
 * @returns {void}
 */
async function displayPhotos() {
  totalImages = 0;
  imagesLoaded = 0;
  totalImages = photosArray.length;
  
  photosArray.forEach((photo) => {
    // create a link to picsum
    const linkItem = document.createElement("a");
    setElementAtrributes(linkItem, { href: photo.url, target: "_blank" });
    //create img for photo
    const picture = document.createElement("img");
    setElementAtrributes(picture, {
      src: `https://picsum.photos/id/${photo.id}/600/700`,
      alt: `${photo.author}-${photo.id}`,
      title: photo.author,
    });
    //add load event listener to imgs
    picture.addEventListener("load", onImageLoad);
    //add img to the a element
    linkItem.appendChild(picture);
    imageContainer.appendChild(linkItem);
    imageContainer;
  });
  page++;
}

/**
 * Function to get pictures from Picsum Api
 * @returns {void}
 */
async function getPhotos() {
  try {
    setLoading(true);
    const response = await fetch(imageApi(page));
    photosArray = await response.json();
    displayPhotos();
    setLoading(false);
  } catch (error) {
    onError(error.message);
    setLoading(false);
  }
}

//handler functions

/**
 * Sets ready state to true when all images are loaded.
 * @returns {void}
 */
function onImageLoad() {
  imagesLoaded++;
  if (imagesLoaded === totalImages) {
    ready = true;
  }
}

/**
 * Triggers fetch when the user is near the bottom of the picture list.
 * @returns {void}
 */
function onScrollBottom() {
  const isScrollNearBottom =
    window.innerHeight + window.scrollY >= document.body.offsetHeight - 1000;

  if (isScrollNearBottom && ready) {
    ready = false;
    getPhotos();
  }
}

/**
 * Error handling function.
 * Sets error message and displays popup
 * @param {Error} error
 * @returns {void}
 */
function onError(error) {
  errorMessage.textContent = error;
  errorOverlay.hidden = false;
  popup.hidden = false;
}

//Event Listeners
errorOverlay.addEventListener("click", hidePopup);
closeButton.addEventListener("click", hidePopup);
popup.addEventListener("click", (e) => e.stopPropagation());
window.addEventListener("scroll", onScrollBottom);

//On Initial Load
getPhotos();
