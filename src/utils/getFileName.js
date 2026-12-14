import { removeFileExtension } from './removeFileExtension';

/**
 * Extracts the file name from a given path.
 *
 * Supports both Unix (/) and Windows (\) path separators.
 * Optionally removes the file extension using removeFileExtension.
 *
 * Returns an empty string if the input is not a valid non-empty string.
 *
 * @param {string} path - The file path or name.
 * @param {Object} [options] - Optional configuration.
 * @param {boolean} [options.stripExtension=false] - Whether to remove the file extension.
 * @returns {string} The extracted file name, optionally without its extension.
 */
export function getFileName(path, { stripExtension = false } = {}) {
	// Return an empty string if the input is not a valid string
	if (typeof path !== 'string') {
		return '';
	}

	// Remove leading and trailing whitespace from the path
	const value = path.trim();

	// Find the last Unix or Windows path separator
	const separatorIndex = Math.max(value.lastIndexOf('/'), value.lastIndexOf('\\'));

	// Extract the file name after the last path separator
	const name = value.slice(separatorIndex + 1);

	// Return the extracted file name without further processing when extension removal is not requested
	if (!stripExtension) {
		return name;
	}

	// Remove the file extension while preserving special extensions handled by removeFileExtension
	return removeFileExtension(name);
}
