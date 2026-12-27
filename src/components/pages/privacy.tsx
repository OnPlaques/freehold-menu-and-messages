import { ContactAction, Intro } from "@/components/cafe";

export function PrivacyPage() {
  return (
    <div className="container">
      <Intro
        label="Your information"
        title="Privacy, in plain language."
        description="Draft notice for owner review before publication. This is not a legal compliance certification."
      />
      <div className="page-content prose">
        <div className="notice">
          Owner review required under Kenya’s Data Protection Act 2019. Confirm the business’s
          contact, retention period, lawful basis and rights process before publication.
        </div>
        <h2>What you choose to share</h2>
        <p>
          Ordering and enquiry forms ask for your name, phone number, order or event details, and
          sometimes a delivery address. Do not include sensitive information. Event and catering
          entries and your plate stay in the open page; this website does not save them.
        </p>
        <h2>Takeaway and delivery orders</h2>
        <p>
          When you place an order, we save your name, phone number, dishes, instructions, delivery
          address, any location you share and your M-Pesa code. Cafe staff who sign in can see them.
          A rider sees your name, phone number, dishes and location only while your order is
          assigned to them. Anyone with your private order link can open that order, so keep it to
          yourself. The owner of this website is emailed about each new order.
        </p>
        <h2>Table bookings and requests</h2>
        <p>
          When you book a table or ask for one, we save your name, phone number, number of guests,
          date, time, table and any occasion you add. The cafe uses them to hold your table and to
          contact you about it. Only cafe staff who sign in can see them; other visitors never can.
          Each booking or request is also emailed to the owner of this website. Your confirmation
          stays in this browser tab until you close it.
        </p>
        <h2>WhatsApp requests</h2>
        <p>
          When sending is enabled, choosing to request an event or catering, or to send your order
          or table booking, opens WhatsApp with your request filled in. You choose whether to send
          it. The cafe receives information only after you send the message. WhatsApp’s own privacy
          terms apply; review them before sending. The cafe must confirm event and catering
          requests.
        </p>
        <h2>How the cafe uses information</h2>
        <p>
          Information is intended to help respond to your request and arrange your meal or visit.
          The owner must confirm who can access messages and bookings, how long they are retained
          and the lawful basis for processing them. The retention period has not yet been confirmed.
        </p>
        <h2>Site analytics</h2>
        <p>
          We count basic visit statistics for every visitor: pages visited, time on page, page speed
          and errors. This uses no cookies and doesn’t identify you. We record clicks and other
          actions for every visitor, unless your browser sends a Global Privacy Control signal.
        </p>
        <p>
          Statistics include pages visited, referrers, country, browser, operating system and device
          type, duration, speed, errors and clicks. Lovable’s analytics stores nothing on your
          device, doesn’t keep IP addresses and doesn’t identify visitors. Detailed data is kept for
          90 days and daily summaries for a year. Lovable collects this data for us.{" "}
          <a className="text-link" href="https://lovable.dev/privacy">
            Lovable’s privacy policy
          </a>{" "}
          explains how it handles it.
        </p>
        <h2>Hosting and external links</h2>
        <p>
          Our hosting provider sets one strictly necessary cookie. It makes sure every page you load
          comes from the same version of the site. It holds no information about you and expires
          within 7 days. Images are loaded from our hosting provider. External links open other
          services, which have their own policies. The Visit & Contact page shows a Google map,
          which connects your browser to Google.
        </p>
        <h2>Your choices and rights</h2>
        <p>
          You can choose not to send a request. Staff can cancel a booking for you. To ask about
          access, correction, deletion or other rights under Kenya’s Data Protection Act 2019,{" "}
          <ContactAction kind="call" className="text-link">
            call the cafe
          </ContactAction>
          . The owner must confirm this process and any applicable legal limits. You may also
          consult Kenya’s Office of the Data Protection Commissioner.
        </p>
      </div>
    </div>
  );
}
