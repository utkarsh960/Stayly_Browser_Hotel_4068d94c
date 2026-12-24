interface SchemaMarkupProps {
  name?: string;
  description?: string;
  url?: string;
}

export const SchemaMarkup = ({
  name = 'Stayly Browser Hotel',
  description = '',
  url = 'https://yourdomain.com',
}: SchemaMarkupProps) => {
  const schema = {
    ...{
    "@context": "https://schema.org",
    "@type": "Store",
    "name": "Stayly Browser Hotel",
    "description": "Build a hotel booking web app. Pages: Home (a search with destination, dates and guests), Results (hotel cards with photos, rating, price per night and amenities, with filters for price, stars and facilities, and a map toggle), Hotel detail (gallery, rooms with prices and availability for the chosen dates, amenities and reviews), and Checkout (guest details, a price breakdown with taxes and a confirmation screen with a booking reference). A My bookings page lets the user view or cancel a stay. Realistic sample hotels. Elegant travel design with large photos, a warm accent color and a responsive layout. make sure wont create all fucntionality just minimal fucntionality but design should top notch. i do need whole functionality just working prototype",
    "url": "https://yourdomain.com",
    "currenciesAccepted": "USD",
    "paymentAccepted": "Credit Card"
},
    name,
    description,
    url,
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};
