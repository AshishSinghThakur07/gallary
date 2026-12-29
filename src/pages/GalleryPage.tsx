export function GalleryNotice() {
  return <section id="gallery" style={{padding:'clamp(5rem,12vw,11rem) 6vw',textAlign:'center'}}>
    <p style={{letterSpacing:'.16em'}}>GALLERY</p>
    <h2 style={{fontSize:'clamp(2rem,6vw,5rem)'}}>Revealing Soon</h2>
  </section>;
}
export function GalleryPage(){return <main><GalleryNotice /></main>}
