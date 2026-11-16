import { formatPrice } from "../data/courses";

// The price, with the original price struck through in red when the course is on offer.
export default function CoursePrice({ course, originalClassName = "" }) {
  const price = Number(course.price);
  const original = Number(course.originalPrice);
  const onOffer = Number.isFinite(original) && original > price;

  return (
    <>
      {onOffer ? (
        <>
          <span className="sr-only">Original price </span>
          <s className={`font-semibold text-red-600 decoration-red-600 decoration-2 ${originalClassName}`}>{formatPrice(original)}</s>
          <span className="sr-only">, now</span>{" "}
        </>
      ) : null}
      {formatPrice(price)}
    </>
  );
}
