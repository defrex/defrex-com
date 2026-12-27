/** The name as a wordmark. Its j is dotless, with a red dot placed above. */
export function TypeName() {
  return (
    <>
      <span className="sr-only">Aron Jones</span>
      <span aria-hidden>
        aron <span className="type-j">ȷ</span>ones
      </span>
    </>
  )
}
