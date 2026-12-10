'use client';

import { CrTimeline, CrTimelineItem } from '@cristal-ui/react';

export default function TimelineOrder() {
  return (
    <div style={{ width: '100%' }}>
      <CrTimeline label="Order history">
        <CrTimelineItem date="2026-12-01T09:12" heading="Order placed" />
        <CrTimelineItem date="2026-12-01T09:15" heading="Payment accepted" status="success" />
        <CrTimelineItem date="2026-12-02" heading="Shipped" status="info">
          Parcel handed to the carrier.
        </CrTimelineItem>
        <CrTimelineItem date="2026-12-03" heading="Delivery failed" status="danger">
          Recipient away, new attempt tomorrow.
        </CrTimelineItem>
        <CrTimelineItem date="2026-12-04" dateText="Today" heading="Delivered" status="success" />
      </CrTimeline>
    </div>
  );
}
