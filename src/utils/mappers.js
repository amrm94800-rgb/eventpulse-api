export function mapEvent(row) {
  if (!row) return row;
  return {
    id: row.id,
    organizerId: row.organizer_id,
    organizerName: row.organizer_name,
    title: row.title,
    description: row.description,
    category: row.category,
    location: row.location,
    startAt: row.start_at,
    endAt: row.end_at,
    capacity: row.capacity,
    priceCents: row.price_cents,
    status: row.status,
    registeredCount: row.registered_count ?? 0,
    averageRating: row.average_rating ?? null,
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function publicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.created_at
  };
}
