/**
 * Cloudinary Upload Module - Prabhat Maharjan Studio
 * Handles unsigned direct browser uploads for Audio (MP3/WAV/OGG) and Images (Covers/Gallery).
 */

window.CLOUDINARY_CONFIG = {
  cloudName: 'ksg8lk4z',
  uploadPreset: 'prabhat_studio'
};

window.CLOUDINARY_READY = Boolean(
  window.CLOUDINARY_CONFIG.cloudName && window.CLOUDINARY_CONFIG.uploadPreset
);

/**
 * Upload a file directly to Cloudinary using unsigned preset with progress tracking
 * @param {File} file
 * @param {'image'|'video'|'auto'} resourceType - Use 'video' or 'auto' for audio files (MP3/WAV)
 * @param {string} folder
 * @param {function} onProgress
 * @returns {Promise<string>} - Secure HTTPS URL
 */
window.uploadToCloudinary = function(file, resourceType = 'auto', folder = 'prabhat_studio', onProgress = () => {}) {
  const { cloudName, uploadPreset } = window.CLOUDINARY_CONFIG;
  if (!cloudName || !uploadPreset) {
    return Promise.reject(new Error('Cloudinary is not configured.'));
  }

  const endpoint = `https://api.cloudinary.com/v1_1/${cloudName}/${resourceType}/upload`;
  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  if (folder) {
    formData.append('folder', folder);
  }

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', endpoint, true);

    xhr.upload.addEventListener('progress', (e) => {
      if (e.lengthComputable) {
        const pct = Math.round((e.loaded / e.total) * 100);
        onProgress(pct);
      }
    });

    xhr.addEventListener('load', () => {
      try {
        const res = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300 && res.secure_url) {
          resolve(res.secure_url);
        } else {
          const msg = (res.error && res.error.message) ? res.error.message : `Upload failed (HTTP ${xhr.status})`;
          reject(new Error(msg));
        }
      } catch (err) {
        reject(new Error(`Invalid response from Cloudinary (HTTP ${xhr.status})`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error while uploading to Cloudinary.'));
    });

    xhr.send(formData);
  });
};

/**
 * Upload audio file (MP3, WAV, OGG) to Cloudinary
 */
window.uploadAudioToCloud = function(file, trackId, onProgress = () => {}) {
  return window.uploadToCloudinary(file, 'video', 'prabhat_studio/tracks', onProgress);
};

/**
 * Upload image file (Cover Art / Gallery Photo) to Cloudinary
 */
window.uploadImageToCloud = function(file, folder = 'prabhat_studio/images', onProgress = () => {}) {
  return window.uploadToCloudinary(file, 'image', folder, onProgress);
};
