export function eventKind(eventOrCategory = '') {
  const raw = typeof eventOrCategory === 'string'
    ? eventOrCategory
    : `${eventOrCategory?.category || ''} ${eventOrCategory?.type || ''}`;
  const value = raw.toLowerCase();
  if (value.includes('football')) return 'football';
  if (value.includes('tennis')) return 'tennis';
  if (value.includes('concert')) return 'concert';
  if (value.includes('festival')) return 'festival';
  if (value.includes('comedy')) return 'comedy';
  if (value.includes('theatre')) return 'theatre';
  return 'event';
}

export function locationSchema(event) {
  const kind = eventKind(event);
  const schemas = {
    football: {
      selectorTitle: 'Choose your section',
      selectorEyebrow: 'Stadium map',
      primaryLabel: 'Section',
      areaLabel: 'Stand',
      fields: [
        { key: 'stand', label: 'Stand', options: ['North', 'South', 'East', 'West', 'Not shown on ticket'] },
        { key: 'section', label: 'Section', placeholder: 'N2 or Not shown on ticket' },
        { key: 'row', label: 'Row', placeholder: 'C or Not shown on ticket' },
        { key: 'seatStart', label: 'Seat number', placeholder: '11' },
      ],
    },
    tennis: {
      selectorTitle: 'Choose your court area',
      selectorEyebrow: 'Court seating',
      primaryLabel: 'Court Side',
      areaLabel: 'Tier',
      fields: [
        { key: 'stand', label: 'Court Side', options: ['Courtside', 'Baseline', 'Sideline', 'Upper Court', 'Not shown on ticket'] },
        { key: 'section', label: 'Tier / Section', placeholder: 'Lower Tier A' },
        { key: 'row', label: 'Row', placeholder: 'C or Not shown on ticket' },
        { key: 'seatStart', label: 'Seat number', placeholder: '11' },
      ],
    },
    concert: {
      selectorTitle: 'Choose your area',
      selectorEyebrow: 'Venue seating',
      primaryLabel: 'Floor/Tier',
      areaLabel: 'Section',
      fields: [
        { key: 'stand', label: 'Floor/Tier', options: ['Floor', 'Lower Bowl', 'Upper Bowl', 'VIP Tier', 'Not shown on ticket'] },
        { key: 'section', label: 'Section', placeholder: 'A2 or Not shown on ticket' },
        { key: 'row', label: 'Row', placeholder: 'C or Not shown on ticket' },
        { key: 'seatStart', label: 'Seat number', placeholder: '11' },
      ],
    },
    festival: {
      selectorTitle: 'Choose your pass type',
      selectorEyebrow: 'Festival passes',
      primaryLabel: 'Admission Type',
      areaLabel: 'Pass Duration',
      fields: [
        { key: 'stand', label: 'Admission Type', options: ['General Admission', 'VIP', 'Premium Viewing', 'Backstage Experience', 'Not shown on ticket'] },
        { key: 'section', label: 'Pass Duration', placeholder: 'Single day, weekend or full festival' },
      ],
    },
    theatre: {
      selectorTitle: 'Choose your area',
      selectorEyebrow: 'Theatre seating',
      primaryLabel: 'Stalls/Balcony',
      areaLabel: 'Row',
      fields: [
        { key: 'stand', label: 'Stalls/Balcony', options: ['Stalls', 'Dress Circle', 'Balcony', 'Box', 'Not shown on ticket'] },
        { key: 'row', label: 'Row', placeholder: 'C or Not shown on ticket' },
        { key: 'seatStart', label: 'Seat number', placeholder: '11' },
      ],
    },
    comedy: {
      selectorTitle: 'Choose your area',
      selectorEyebrow: 'Comedy seating',
      primaryLabel: 'Main Floor/Balcony',
      areaLabel: 'Row',
      fields: [
        { key: 'stand', label: 'Main Floor/Balcony', options: ['Main Floor', 'Balcony', 'Premium Table', 'Rear Floor', 'Not shown on ticket'] },
        { key: 'row', label: 'Row', placeholder: 'C or Not shown on ticket' },
        { key: 'seatStart', label: 'Seat number', placeholder: '11' },
      ],
    },
  };
  return schemas[kind] || schemas.concert;
}

export function formatListingLocation(event, listing = {}) {
  const kind = eventKind(event);
  const seats = listing.seats || listing.seat || listing.seatStart || 'Not shown';
  const section = listing.section || 'Not shown';
  const row = listing.row || 'Not shown';
  const stand = listing.stand || listing.area || event?.area || 'Not shown';

  if (kind === 'festival') {
    const admission = listing.admissionType || event?.area || 'General Admission';
    const duration = listing.passDuration || (section === 'N2' ? 'Weekend pass' : section === 'N3' ? 'Full festival pass' : 'Single day pass');
    return {
      primary: `${admission}`,
      secondary: `Pass duration ${duration}`,
      compact: `${admission} · ${duration}`,
      filterKey: listing.section || section,
      sectionLabel: admission,
      rowSeats: duration,
    };
  }

  if (kind === 'tennis') {
    return {
      primary: `${stand} · ${section}`,
      secondary: `Row ${row} · Seats ${seats}`,
      compact: `${stand} · ${section} · Row ${row} · Seats ${seats}`,
      filterKey: listing.section,
      sectionLabel: `${stand} · ${section}`,
      rowSeats: `Row ${row}, Seats ${seats}`,
    };
  }

  if (kind === 'concert') {
    return {
      primary: `${stand} · Section ${section}`,
      secondary: `Row ${row} · Seats ${seats}`,
      compact: `${stand} · Section ${section} · Row ${row} · Seats ${seats}`,
      filterKey: listing.section,
      sectionLabel: `${stand} · Section ${section}`,
      rowSeats: `Row ${row}, Seats ${seats}`,
    };
  }

  if (kind === 'theatre' || kind === 'comedy') {
    return {
      primary: `${stand}`,
      secondary: `Row ${row} · Seats ${seats}`,
      compact: `${stand} · Row ${row} · Seats ${seats}`,
      filterKey: listing.section,
      sectionLabel: stand,
      rowSeats: `Row ${row}, Seats ${seats}`,
    };
  }

  return {
    primary: `${stand} Stand · Section ${section}`,
    secondary: `Row ${row} · Seats ${seats}`,
    compact: `${stand} Stand · Section ${section} · Row ${row} · Seats ${seats}`,
    filterKey: listing.section,
    sectionLabel: `${stand} Stand ${section}`,
    rowSeats: `Row ${row}, Seats ${seats}`,
  };
}

export function formatSellLocation(form = {}) {
  const kind = eventKind(`${form.competition || ''} ${form.awayTeam || ''}`);
  const seatEnd = form.seatEnd ? `-${form.seatEnd}` : '';
  if (kind === 'festival') return `${form.stand || 'Admission not shown'} · ${form.section || 'Duration not shown'}`;
  if (kind === 'theatre' || kind === 'comedy') return `${form.stand || 'Area not shown'} · Row ${form.row || 'Not shown'} · Seats ${form.seatStart || 'Not shown'}${seatEnd}`;
  if (kind === 'tennis') return `${form.stand || 'Court side not shown'} · ${form.section || 'Tier not shown'} · Row ${form.row || 'Not shown'} · Seats ${form.seatStart || 'Not shown'}${seatEnd}`;
  if (kind === 'concert') return `${form.stand || 'Floor/Tier not shown'} · Section ${form.section || 'Not shown'} · Row ${form.row || 'Not shown'} · Seats ${form.seatStart || 'Not shown'}${seatEnd}`;
  return `${form.stand || 'Stand not shown'} · Section ${form.section || 'Not shown'} · Row ${form.row || 'Not shown'} · Seats ${form.seatStart || 'Not shown'}${seatEnd}`;
}

export function legacySeatToDisplay(record = {}) {
  return record.locationDisplay || record.ticketLocation || record.seat || 'Ticket location not shown';
}
