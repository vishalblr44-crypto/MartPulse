function buildOrderTracking(shippingAddress, lastUpdatedAt = new Date()) {
  const destinationAddress = [
    shippingAddress.street,
    shippingAddress.city,
    shippingAddress.state,
    shippingAddress.postalCode
  ]
    .filter(Boolean)
    .map((part) => part.trim())
    .join(", ");

  if (!destinationAddress) {
    throw new Error("A delivery address is required to create map tracking details.");
  }

  const encodedDestination = encodeURIComponent(destinationAddress);

  return {
    provider: "Google Maps",
    destinationAddress,
    mapEmbedUrl: `https://maps.google.com/maps?q=${encodedDestination}&output=embed`,
    directionsUrl: `https://www.google.com/maps/dir/?api=1&destination=${encodedDestination}`,
    lastUpdatedAt
  };
}

module.exports = buildOrderTracking;
