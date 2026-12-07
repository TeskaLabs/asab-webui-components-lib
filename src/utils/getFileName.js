/**
 * Extracts the file name from a given path.
 *
 * Supports both Unix (/) and Windows (\) path separators.
 * Optionally removes the file extension.
 *
 * Returns an empty string if the input is not a valid non-empty string.
 *
 * @param {string} path - The file path or name.
 * @param {Object} [options] - Optional configuration.
 * @param {boolean} [options.stripExtension=false] - Whether to remove the file extension.
 * @returns {string} The extracted file name, optionally without its extension.
 */
export function getFileName(path, { stripExtension = false } = {}) {
	// Check that the input is a string
	if (typeof path !== 'string') {
		return '';
	}

	// Remove leading and trailing whitespace
	const value = path.trim();

	// Find the last occurrence of either Unix or Windows path separator
	const separatorIndex = Math.max(value.lastIndexOf('/'), value.lastIndexOf('\\'));

	// Extract the last segment of the path
	const name = value.slice(separatorIndex + 1);

	// Return the file name with its extension if extension removal is disabled
	if (!stripExtension) {
		return name;
	}

	// Find the last dot in the file name
	const dotIndex = name.lastIndexOf('.');

	// Remove the last extension if the dot is not the first or last character
	return dotIndex > 0 && dotIndex < name.length - 1
		? name.slice(0, dotIndex)
		: name;
}
