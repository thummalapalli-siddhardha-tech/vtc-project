export async function fetchAddressFromCoords(lat, lon) {
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`);
        const data = await response.json();
        return data.display_name;
    } catch (error) {
        console.error("Error fetching address:", error);
        return `${lat.toFixed(6)}, ${lon.toFixed(6)}`; // Fallback to coords
    }
}

export function handleLocationFetch(btnElement, inputElement, isAddress = false) {
    if (!navigator.geolocation) {
        alert('Geolocation is not supported by your browser.');
        return;
    }

    const originalHtml = btnElement.innerHTML;
    btnElement.innerHTML = '<i class="ph ph-spinner ph-spin"></i>';
    btnElement.disabled = true;

    navigator.geolocation.getCurrentPosition(
        async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            const address = await fetchAddressFromCoords(lat, lon);
            inputElement.value = address;

            btnElement.innerHTML = originalHtml;
            btnElement.disabled = false;
        },
        (error) => {
            console.error("Geolocation error:", error);
            const type = isAddress ? 'address' : 'location';
            alert(`Unable to retrieve your ${type}: ${error.message}`);
            btnElement.innerHTML = originalHtml;
            btnElement.disabled = false;
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
}
