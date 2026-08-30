export const calculateDailyCalories = (data) => {
  const weight = parseFloat(data?.weight);
  const height = parseFloat(data?.height);
  const age = parseInt(data?.age, 10);
  const gender = data?.gender || 'male';

  if (!weight || !height || !age) return null;

  // Mifflin-St Jeor formulasi
  let bmr = 10 * weight + 6.25 * height - 5 * age;
  bmr = gender === 'male' ? bmr + 5 : bmr - 161;

  const maintenance = Math.round(bmr * 1.375);

  return {
    bmr: Math.round(bmr),
    maintenance,
    weightLoss: maintenance - 500,
    weightGain: maintenance + 500,
  };
};