export function miceDetailPath(image) {
  return image.tourPackage?.published && image.tourPackage.slug
    ? `/mice-tour/${encodeURIComponent(image.tourPackage.slug)}`
    : `/mice-tour/gallery-${encodeURIComponent(image._id)}`;
}
