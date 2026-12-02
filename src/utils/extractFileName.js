/**
 * Extracts the file name from a given path.
 *
 * Supports both Unix (/) and Windows (\) path separators.
 * Returns an empty string if the input is not a valid non-empty string.
 *
 * @param {string} path - The file path or name.
 * @returns {string} The extracted file name without the directory path.
 */
export function extractFileName(path) {
	// Check that the input is a non-empty string
	if ((typeof path !== 'string') || !path.trim()) {
		return '';
	}

	// Split the path using Unix or Windows separators and return the last segment
	return path.split(/[\\/]/).pop() || '';
}
