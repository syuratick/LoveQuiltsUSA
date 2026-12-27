import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import  DOMPurify  from 'dompurify';
import { getRecipients, type Recipient } from '../util/LoveQuiltAPI';
import { formatDate } from '../util/Common';
import topBanner from '../assets/images/header.png';
import angelWings from '../assets/images/angel-wings.svg';


const ChildDetail = () => {
  const { year, id } = useParams<{ year: string; id: string }>();
  const [child, setChild] = useState<Recipient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<'signups' | 'squares'>('signups');
  const detailPanelRef = useRef<HTMLElement | null>(null);
  const previousPanelRef = useRef(activePanel);

  useEffect(() => {
    const fetchChild = async () => {
      setLoading(true);
      setError(null);
      try {
        const recipients = await getRecipients(Number(year));
        const found = recipients.find((r) => r.id === id);
        if (found) {
          setChild(found);
        } else {
          setError('Child not found');
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    if (year && id) {
      fetchChild();
    }
  }, [year, id]);

  useEffect(() => {
    if (previousPanelRef.current === activePanel) {
      return;
    }

    previousPanelRef.current = activePanel;
    const hasPanelContent = activePanel === 'signups'
      ? Boolean(child?.signups?.length)
      : activePanel === 'squares'
        ? Boolean(child?.signups?.some((signup) => signup.imageLink))
        : false;

    if (hasPanelContent) {
      detailPanelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [activePanel, child]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <p className="text-muted">Loading...</p>
      </div>
    );
  }

  if (error || !child) {
    return (
      <div className="container py-5 text-center">
        <p className="text-danger">{error || 'Child not found'}</p>
        <Link to="/" className="btn-back-home">
          &larr; Back to Home
        </Link>
      </div>
    );
  }

  const squareSignups = child.signups?.filter((signup) => signup.imageLink) ?? [];

  return (
    <div className="child-detail-page">
      {/* Hero banner */}
      <div className="child-detail-banner">
        <img
          className="child-detail-banner-img"
          src={topBanner}
          alt="Wall of Courage banner"
        />
        <div className="child-detail-banner-overlay">
          <h1 className="child-detail-banner-title">
            Our Wall of Courage: Meet the {year} Recipients.
          </h1>
        </div>
      </div>

      {/* Detail card */}
      <div className="container py-5">
        <div className="child-detail-card">
          <div className="row">
            {/* Left – info */}
            <div className="col-lg-7">
              <span className="child-detail-age-badge">
                {child.age} Years Old
              </span>

              <h2 className="child-detail-name recipient-name">
                {child.name}
                {child.deceased && (
                  <img className="deceased-indicator" src={angelWings} alt="In loving memory" />
                )}
              </h2>

              <p className="child-detail-meta">
                <span className="meta-label">Theme:</span> {child.theme}
                </p>
                <p className="child-detail-meta">
                <span className="meta-label">Favorite Colors:</span>{' '}
                {child.color}
              </p>
              <p className="child-detail-meta">
                <span className="meta-label">Diagnosis:</span>{' '}
                {child.diagnosis}
              </p>

              <div className="child-detail-dates">
                <div>
                  <p className="child-detail-date-label">Due Date</p>
                  <p className="child-detail-date-value">
                    &#128197; {formatDate(child.dueDate)}
                  </p>
                </div>
              </div>              
            </div>

            {/* Right – image placeholder */}
            <div className="col-lg-5 d-flex align-items-center justify-content-center">
              <div className="child-detail-images">
                {child.profilePicture ? (
                  <img
                    className="child-detail-img"
                    src={child.profilePicture}
                    alt={child.name}
                  />
                ) : (
                  <div className="child-detail-img-placeholder">
                    <span>Photos coming from database</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Journey / Story section */}
        <div className="child-detail-story">
          <h3 className="child-detail-story-heading">
            {child.name.split('.')[0]}'s Journey
          </h3>
          <div className="child-detail-story-text">
            {/* {child.story.split('\n').map((paragraph, idx) => (
              <p key={idx}>{paragraph}</p>
            ))} */}
            <div
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(child.story),
                }}
              />
          </div>
        </div>

        {/* Back link */}
        <div className="mt-4">
          <div className="child-detail-actions">
             <button
               type="button"
               className={`btn-detail-primary ${activePanel === 'signups' ? 'active' : ''}`}
               aria-pressed={activePanel === 'signups'}
               onClick={() => setActivePanel('signups')}
             >
                  Signups
             </button>
                <button
                  type="button"
                  className={`btn-detail-primary ${activePanel === 'squares' ? 'active' : ''}`}
                  aria-pressed={activePanel === 'squares'}
                  onClick={() => setActivePanel('squares')}
                >
                  Squares Received 
             </button>
                <a href="#finished" className="btn-detail-primary">
                  Finished Quilt 
                </a> 
             </div>
             {activePanel === 'signups' &&  (
               <section className="child-detail-signups" id="signup" ref={detailPanelRef}>
                 <h3 className="child-detail-signups-heading">Pattern signup</h3>
                 {child.signups?.length ? (
                 <ul className="child-detail-signups-list">
                   {child.signups?.map((signup, index) => (
                     <li
                       className="child-detail-signup"
                       key={`${signup.stitcher}-${signup.description}-${index}`}
                     >
                       <div>
                         <p className="child-detail-signup-description">{signup.description}</p>
                         <p className="child-detail-signup-stitcher">
                           Stitcher: <span>{signup.stitcher}</span>
                         </p>
                       </div>
                       <span className="child-detail-signup-status">Received</span>
                     </li>
                   ))}
                 </ul>): (
                   <p className="child-detail-squares-empty">No signups received yet.</p>
                 )}
               </section>
             )}
             {activePanel === 'squares' && (
               <section className="child-detail-squares" id="squares" ref={detailPanelRef}>
                 <h3 className="child-detail-signups-heading">Squares received</h3>
                 {squareSignups.length > 0 ? (
                   <ul className="child-detail-squares-grid">
                     {squareSignups.map((signup, index) => (
                       <li
                         className="child-detail-square"
                         key={`${signup.stitcher}-${signup.imageLink}-${index}`}
                       >
                         <img
                           className="child-detail-square-image"
                           src={signup.imageLink}
                           alt={`Cross-stitch square by ${signup.stitcher}`}
                           loading="lazy"
                         />
                         <div className="child-detail-square-details">
                           <p>Stitcher: <span>{signup.stitcher}</span></p>
                           {signup.submittedDate && (
                             <p>Submitted: <span>{formatDate(signup.submittedDate)}</span></p>
                           )}
                         </div>
                       </li>
                     ))}
                   </ul>
                 ) : (
                   <p className="child-detail-squares-empty">No squares received yet.</p>
                 )}
               </section>
             )}
             <br/>
          <Link to="/" className="btn-back-home">
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ChildDetail;
