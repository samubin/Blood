import { bangladeshData } from './bangladeshData'

export type LocationFields = { division: string; district: string; upazila: string }
export const emptyLocation = { division: '', district: '', upazila: '' }

export const divisions = Object.keys(bangladeshData).sort()
export const districts = divisions.flatMap(d => Object.keys(bangladeshData[d])).sort()

export function divisionFor(district: string) {
  return divisions.find(d => Object.hasOwn(bangladeshData[d], district)) || ''
}

export function upazilasFor(district: string) {
  const division = divisionFor(district)
  return division ? [...bangladeshData[division][district]].sort() : []
}

const banglaNames: Record<string, string> = {
  Dhaka: 'ঢাকা',
  Gazipur: 'গাজীপুর',
  Narayanganj: 'নারায়ণগঞ্জ',
  Tangail: 'টাঙ্গাইল',
  Faridpur: 'ফরিদপুর',
  Manikganj: 'মানিকগঞ্জ',
  Munshiganj: 'মুন্সিগঞ্জ',
  Narsingdi: 'নরসিংদী',
  Madaripur: 'মাদারীপুর',
  Gopalganj: 'গোপালগঞ্জ',
  Rajbari: 'রাজবাড়ী',
  Shariatpur: 'শরীয়তপুর',
  Kishoreganj: 'কিশোরগঞ্জ',
  Chattogram: 'চট্টগ্রাম',
  CoxsBazar: 'কক্সবাজার',
  Cumilla: 'কুমিল্লা',
  Feni: 'ফেনী',
  Brahmanbaria: 'ব্রাহ্মণবাড়িয়া',
  Noakhali: 'নোয়াখালী',
  Lakshmipur: 'লক্ষ্মীপুর',
  Chandpur: 'চাঁদপুর',
  Rangamati: 'রাঙামাটি',
  Khagrachhari: 'খাগড়াছড়ি',
  Bandarban: 'বান্দরবান',
  Rajshahi: 'রাজশাহী',
  Bogura: 'বগুড়া',
  Pabna: 'পাবনা',
  Natore: 'নাটোর',
  Joypurhat: 'জয়পুরহাট',
  Naogaon: 'নওগাঁ',
  Chapainawabganj: 'চাঁপাইনবাবগঞ্জ',
  Sirajganj: 'সিরাজগঞ্জ',
  Khulna: 'খুলনা',
  Jashore: 'যশোর',
  Satkhira: 'সাতক্ষীরা',
  Bagerhat: 'বাগেরহাট',
  Kushtia: 'কুষ্টিয়া',
  Meherpur: 'মেহেরপুর',
  Chuadanga: 'চুয়াডাঙ্গা',
  Jhenaidah: 'ঝিনাইদহ',
  Magura: 'মাগুরা',
  Narail: 'নড়াইল',
  Barishal: 'বরিশাল',
  Patuakhali: 'পটুয়াখালী',
  Bhola: 'ভোলা',
  Pirojpur: 'পিরোজপুর',
  Jhalokathi: 'ঝালকাঠি',
  Barguna: 'বরগুনা',
  Sylhet: 'সিলেট',
  Moulvibazar: 'মৌলভীবাজার',
  Habiganj: 'হবিগঞ্জ',
  Sunamganj: 'সুনামগঞ্জ',
  Rangpur: 'রংপুর',
  Dinajpur: 'দিনাজপুর',
  Kurigram: 'কুড়িগ্রাম',
  Gaibandha: 'গাইবান্ধা',
  Lalmonirhat: 'লালমনিরহাট',
  Nilphamari: 'নীলফামারী',
  Panchagarh: 'পঞ্চগড়',
  Thakurgaon: 'ঠাকুরগাঁও',
  Mymensingh: 'ময়মনসিংহ',
  Jamalpur: 'জামালপুর',
  Netrokona: 'নেত্রকোনা',
  Sherpur: 'শেরপুর',
}

export function placeName(name: string, bn: boolean) {
  if (bn && Object.hasOwn(banglaNames, name)) return banglaNames[name]
  return name === 'CoxsBazar' ? 'Cox’s Bazar' : name
}
