import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getRecipients, getYears, type Recipient } from '../util/LoveQuiltAPI';
import { formatDate } from '../util/Common';
import topBanner from '../assets/images/header.png';
import angelWings from '../assets/images/angel-wings.svg';

const GalleryPage = () => {
  const currentYear = new Date().getFullYear();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryYear = Number(searchParams.get('year'));
  const activeYear = Number.isInteger(queryYear) && queryYear > 0 ? queryYear : currentYear;
  const [years, setYears] = useState<number[]>([]);
  const [requestResult, setRequestResult] = useState<{
    year: number;
    recipients: Recipient[];
    error: string | null;
  } | null>(null);
  const loading = requestResult?.year !== activeYear;
  const recipients = loading ? [] : requestResult.recipients;
  const error = loading ? null : requestResult.error;

  useEffect(() => {
    let cancelled = false;

    getRecipients(activeYear)
      .then((data) => {
        if (!cancelled) {
          setRequestResult({ year: activeYear, recipients: data, error: null });
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setRequestResult({
            year: activeYear,
            recipients: [],
            error: err instanceof Error ? err.message : 'Something went wrong',
          });
        }
      });

    return () => {
      cancelled = true;
    };

  }, [activeYear]);

  useEffect(() => {
    let cancelled = false;

    getYears()
      .then((data) => {
        if (!cancelled) {
          setYears(data);
        }
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          console.error(err);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const handleYearClick = (year: number) => {
    setSearchParams((currentParams) => {
      currentParams.set('year', String(year));
      return currentParams;
    });
  };

  return (
    <main className="gallery-page">
      {/* Banner */}
      <div className="gallery-page-banner ">
        <img
          className="gallery-page-banner-img"
          src={topBanner}
          alt="Wall of Courage banner"
        />
        <div className="gallery-page-banner-overlay">
          <h1 className="gallery-page-banner-title">
            Our Wall of Courage: Meet the {activeYear} Recipients.
          </h1>
        </div>
      </div>

      {/* Notice bar */}
      <div className="gallery-page-notice py-2">
        <p className="gallery-page-notice-title">
          New Quilts Open On The First Of Each Month. Please Be Sure To Check Back Then.
        </p>
        <p className="gallery-page-notice-sub">
          Please check back on the 1st of each month to see new children added to our list.
        </p>
      </div>

      {/* Cards grid */}
      <div className="container py-3">
        {loading && (
          <div className="text-center py-5">
            <p className="text-muted">Loading...</p>
          </div>
        )}

        {error && (
          <div className="text-center py-5">
            <p className="text-danger">{error}</p>
          </div>
        )}

        {!loading && !error && recipients.length > 0 && (
          <div className="row g-4">
            {recipients.map((child) => (
              <div className="col-lg-4 col-md-6" key={child.id}>
                <div className="gallery-card">
                  <div className="gallery-card-img">
                    {child.profilePicture ? (
                      <img src={child.profilePicture} alt={child.name} />
                    ) : (
                      <div className="gallery-card-img-placeholder">
                        <span>Photo</span>
                      </div>
                    )}
                    <span className="gallery-card-theme">{child.theme}</span>
                  </div>

                  <div className="gallery-card-body">
                    <h4 className="gallery-card-name recipient-name">
                      {child.name}
                      {child.deceased && (
                        <img className="deceased-indicator" src={angelWings} alt="In loving memory" />
                      )}
                    </h4>

                    <p className="gallery-card-label">Diagnosis:</p>
                    <p className="gallery-card-value">{child.diagnosis}</p>

                    <div className="gallery-card-dates">
                      <div>
                        <p className="gallery-card-label">Due Date</p>
                        <p className="gallery-card-date">
                          &#128197; {formatDate(child.dueDate)}
                        </p>
                      </div>
                    </div>

                    <Link
                      to={`/child/${activeYear}/${child.id}`}
                      className="btn-gallery-see-more"
                    >
                      See More
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && recipients.length === 0 && (
          <div className="text-center py-5">
            <p className="text-muted">No recipients found for {activeYear}.</p>
          </div>
        )}
      </div>

      {/* Past years section */}
      <div className="gallery-past-years">
        <div className="container py-5">
          <h2 className="gallery-past-years-heading">
            Looking for a specific quilt from years past?
          </h2>
          <p className="gallery-past-years-text">
            While our focus is on the brave children currently in treatment, we take great pride in our history of comfort.
            Over the years, our community has stitched thousands of squares, creating a lasting impact one year at a time.
          </p>

          <div className="gallery-year-grid">
            {years.map((year) => (
              <button
                key={year}
                className={`gallery-year-btn ${activeYear === year ? 'active' : ''}`}
                onClick={() => handleYearClick(year)}
              >
                {year}
              </button>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default GalleryPage;
