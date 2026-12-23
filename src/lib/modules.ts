import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Patient } from "@/lib/patients";
import type { HospitalDocument } from "@/lib/documents";

export type FieldType = "text" | "number" | "date" | "time" | "select" | "textarea" | "patient";
export type Field = { name: string; label: string; type?: FieldType; options?: string[]; required?: boolean };
export type ModuleDef = {
  key: string; group: string; title: string; description: string;
  fields: Field[]; statuses: string[]; titleField: string; export?: "xml"; word?: boolean;
};

export const DOCTOR_DIRECTORY = [
  { name: "д-р Александър Николов", specialty: "Вътрешни болести", room: "Кабинет 101" },
  { name: "д-р Елена Георгиева", specialty: "Вътрешни болести", room: "Кабинет 102" },
  { name: "д-р Николай Петров", specialty: "Кардиология", room: "Кабинет 201" },
  { name: "д-р Веселина Тодорова", specialty: "Кардиология", room: "Кабинет 202" },
  { name: "д-р Иван Георгиев", specialty: "Хирургия", room: "Кабинет 301" },
  { name: "д-р Стефан Колев", specialty: "Ортопедия и травматология", room: "Кабинет 302" },
  { name: "д-р Мария Стоянова", specialty: "Педиатрия", room: "Кабинет 401" },
  { name: "д-р Радка Илиева", specialty: "Педиатрия", room: "Кабинет 402" },
  { name: "д-р Петър Ангелов", specialty: "Неврология", room: "Кабинет 501" },
  { name: "д-р Емилия Василева", specialty: "Неврология", room: "Кабинет 502" },
  { name: "д-р Христо Маринов", specialty: "Акушерство и гинекология", room: "Кабинет 601" },
  { name: "д-р Десислава Павлова", specialty: "Акушерство и гинекология", room: "Кабинет 602" },
  { name: "д-р Калоян Димитров", specialty: "Ендокринология", room: "Кабинет 103" },
  { name: "д-р Теодора Костова", specialty: "Гастроентерология", room: "Кабинет 104" },
  { name: "д-р Борис Радев", specialty: "Пулмология", room: "Кабинет 105" },
  { name: "д-р Йоана Станева", specialty: "Нефрология", room: "Кабинет 106" },
  { name: "д-р Пламен Илиев", specialty: "Урология", room: "Кабинет 303" },
  { name: "д-р Силвия Атанасова", specialty: "Дерматология", room: "Кабинет 107" },
  { name: "д-р Огнян Василев", specialty: "Очни болести", room: "Кабинет 108" },
  { name: "д-р Магдалена Кирилова", specialty: "УНГ болести", room: "Кабинет 109" },
  { name: "д-р Васил Добрев", specialty: "Психиатрия", room: "Кабинет 110" },
  { name: "д-р Румяна Захариева", specialty: "Физикална и рехабилитационна медицина", room: "Кабинет 111" },
  { name: "д-р Ангел Панайотов", specialty: "Анестезиология и интензивно лечение", room: "ОАИЛ" },
  { name: "д-р Кристина Митева", specialty: "Анестезиология и интензивно лечение", room: "ОАИЛ" },
  { name: "д-р Тодор Русев", specialty: "Образна диагностика", room: "Рентген 1" },
  { name: "д-р Аделина Йорданова", specialty: "Образна диагностика", room: "Ехография" },
  { name: "д-р Кирил Стоянов", specialty: "Клинична лаборатория", room: "Лаборатория" },
  { name: "д-р Надежда Влахова", specialty: "Микробиология", room: "Микробиология" },
  { name: "д-р Симеон Марков", specialty: "Патоанатомия", room: "Патоанатомия" },
  { name: "д-р Габриела Пенчева", specialty: "Инфекциозни болести", room: "Кабинет 112" },
  { name: "д-р Любомир Цветков", specialty: "Ревматология", room: "Кабинет 113" },
  { name: "д-р Виктория Борисова", specialty: "Хематология", room: "Кабинет 114" },
  { name: "д-р Здравко Ангелов", specialty: "Медицинска онкология", room: "Кабинет 115" },
  { name: "д-р Петя Желязкова", specialty: "Алергология", room: "Кабинет 116" },
  { name: "д-р Емил Станчев", specialty: "Спешна медицина", room: "Спешен прием" },
  { name: "д-р Снежана Димова", specialty: "Обща медицина", room: "Кабинет 117" },
] as const;

export const SPECIALTIES = [...new Set(DOCTOR_DIRECTORY.map((d) => d.specialty))];
export const DOCTOR_NAMES = DOCTOR_DIRECTORY.map((d) => d.name);

const LABS = ["Клинична лаборатория", "Микробиология", "Патоанатомия", "Образна диагностика (PACS)"];
const WARDS = ["Вътрешно отделение", "Хирургия", "Педиатрия", "АГ отделение", "Неврология", "ОАИЛ", "Спешно отделение"];
const P: Field = { name: "patient", label: "Пациент", type: "patient" };
const PR: Field = { ...P, required: true };
const labFields = (lab: string): Field[] => [
  P, { name: "test", label: "Изследване", required: true }, { name: "lab", label: "Звено", type: "select", options: [lab] },
  { name: "ward", label: "Заявено от", type: "select", options: WARDS }, { name: "date", label: "Дата", type: "date" },
  { name: "priority", label: "Приоритет", type: "select", options: ["Рутинно", "Спешно"] },
  { name: "result", label: "Резултат", type: "textarea" },
];
const LAB_ST = ["Заявено", "В процес", "Готово", "Отказано"];

export const GROUPS = [
  "Регистратура", "Пациенти", "Клиники и отделения", "Параклиника и лаборатории", "Аптека и склад",
  "НЗОК / НЗИС / НОИ", "Финанси и каса", "Операции и процедури", "Медицинска техника", "Управление на персонала", "Болнично обслужване",
];

export const MODULES: ModuleDef[] = [
  { key: "referrals", group: "Регистратура", title: "Направления към лекари", description: "Издаване и изпращане на направления към избран специалист. Лекарят и статусът се виждат в работния регистър.", titleField: "number", word: true,
    statuses: ["Изпратено", "Прието от лекар", "Приключено", "Отказано"],
    fields: [PR, { name: "number", label: "Номер на направление", required: true }, { name: "date", label: "Дата", type: "date", required: true },
      { name: "specialty", label: "Специалност", type: "select", options: SPECIALTIES, required: true },
      { name: "doctor", label: "Изпрати до лекар", type: "select", options: DOCTOR_NAMES, required: true },
      { name: "diagnosis", label: "Диагноза", required: true }, { name: "icd", label: "МКБ-10" },
      { name: "reason", label: "Причина и клиничен въпрос", type: "textarea", required: true }, { name: "notes", label: "Бележки към лекаря", type: "textarea" }] },
  { key: "patient-documents", group: "Регистратура", title: "Документи на пациенти", description: "Медицински документи с преглед, печат и изтегляне във формат Word.", titleField: "number", word: true,
    statuses: ["Чернова", "Издаден", "Архивиран", "Анулиран"],
    fields: [PR, { name: "type", label: "Вид документ", type: "select", options: ["Амбулаторен лист", "Направление", "Епикриза", "Медицинско удостоверение", "Консултативен лист", "Протокол"], required: true },
      { name: "number", label: "Номер", required: true }, { name: "date", label: "Дата", type: "date", required: true },
      { name: "department", label: "Отделение" }, { name: "doctor", label: "Лекар", type: "select", options: DOCTOR_NAMES },
      { name: "content", label: "Медицинско съдържание", type: "textarea", required: true }, { name: "recommendations", label: "Препоръки", type: "textarea" }] },
  { key: "doctors", group: "Регистратура", title: "Лекари и специалности", description: "Справочник на лекарите за избор при часове и направления. Примерните имена не създават профили за вход.", titleField: "name",
    statuses: ["Активен", "В отпуск", "Неактивен"],
    fields: [{ name: "name", label: "Име на лекар", required: true }, { name: "specialty", label: "Специалност", type: "select", options: SPECIALTIES, required: true },
      { name: "room", label: "Кабинет" }, { name: "phone", label: "Вътрешен телефон" }, { name: "schedule", label: "Приемно време" }] },
  { key: "patient-transport", group: "Болнично обслужване", title: "Транспорт на пациенти", description: "Заявки и проследяване на вътрешен и външен транспорт.", titleField: "destination", statuses: ["Заявен", "В движение", "Приключен", "Отменен"],
    fields: [PR, { name: "destination", label: "Дестинация", required: true }, { name: "origin", label: "Отправна точка" }, { name: "date", label: "Дата", type: "date" }, { name: "time", label: "Час", type: "time" }, { name: "vehicle", label: "Автомобил" }, { name: "team", label: "Транспортен екип" }, { name: "notes", label: "Указания", type: "textarea" }] },
  { key: "patient-nutrition", group: "Болнично обслужване", title: "Диети и хранене", description: "Хранителни режими и дневни заявки по пациенти и отделения.", titleField: "diet", statuses: ["Назначена", "Заявена", "Доставена", "Отменена"],
    fields: [P, { name: "diet", label: "Хранителен режим", required: true }, { name: "ward", label: "Отделение", type: "select", options: WARDS }, { name: "date", label: "Дата", type: "date" }, { name: "meal", label: "Хранене", type: "select", options: ["Закуска", "Обяд", "Вечеря", "Целодневно"] }, { name: "portions", label: "Брой порции", type: "number" }, { name: "allergens", label: "Алергии и ограничения", type: "textarea" }, { name: "notes", label: "Указания", type: "textarea" }] },
  { key: "sterilization", group: "Болнично обслужване", title: "Стерилизация", description: "Регистър на партиди инструменти, стерилизационни цикли и контрол.", titleField: "batch", statuses: ["Приета", "В цикъл", "Освободена", "Задържана"],
    fields: [{ name: "batch", label: "Партида", required: true }, { name: "instruments", label: "Инструменти / комплекти", type: "textarea" }, { name: "ward", label: "Отделение", type: "select", options: WARDS }, { name: "date", label: "Дата", type: "date" }, { name: "cycle", label: "Цикъл / апарат" }, { name: "operator", label: "Оператор" }, { name: "control", label: "Резултат от контрол", type: "textarea" }] },
  { key: "operations", group: "Операции и процедури", title: "Операционен дневник", description: "Планиране на операции и записване на извършената интервенция.", titleField: "operation",
    statuses: ["Планирана", "В ход", "Извършена", "Отменена"],
    fields: [P, { name: "operation", label: "Операция", required: true }, { name: "date", label: "Дата", type: "date" },
      { name: "time", label: "Час", type: "time" }, { name: "room", label: "Операционна зала" }, { name: "surgeon", label: "Оператор" },
      { name: "team", label: "Екип" }, { name: "anesthesia", label: "Анестезия" }, { name: "diagnosis", label: "Диагноза" },
      { name: "protocol", label: "Оперативен протокол", type: "textarea" }, { name: "notes", label: "Следоперативни указания", type: "textarea" }] },
  { key: "procedures", group: "Операции и процедури", title: "Медицински процедури", description: "Назначаване и проследяване на манипулации и процедури.", titleField: "procedure",
    statuses: ["Назначена", "В изпълнение", "Изпълнена", "Отменена"],
    fields: [P, { name: "procedure", label: "Процедура / манипулация", required: true }, { name: "date", label: "Дата", type: "date" },
      { name: "time", label: "Час", type: "time" }, { name: "ward", label: "Отделение", type: "select", options: WARDS },
      { name: "doctor", label: "Назначил лекар" }, { name: "performer", label: "Изпълнил" }, { name: "result", label: "Резултат и бележки", type: "textarea" }] },
  { key: "equipment", group: "Медицинска техника", title: "Регистър на апаратурата", description: "Инвентар, местоположение и състояние на медицинската техника.", titleField: "equipment",
    statuses: ["В експлоатация", "В сервиз", "Резервна", "Бракувана"],
    fields: [{ name: "equipment", label: "Апарат / наименование", required: true }, { name: "inventory", label: "Инвентарен №" },
      { name: "model", label: "Модел" }, { name: "serial", label: "Сериен №" }, { name: "ward", label: "Отделение", type: "select", options: WARDS },
      { name: "responsible", label: "Отговорник" }, { name: "inspection", label: "Следваща проверка", type: "date" }, { name: "notes", label: "Бележки", type: "textarea" }] },
  { key: "maintenance", group: "Медицинска техника", title: "Сервиз и профилактика", description: "Заявки за ремонт, технически проверки и сервизни протоколи.", titleField: "equipment",
    statuses: ["Заявена", "В работа", "Приключена", "Отменена"],
    fields: [{ name: "equipment", label: "Апарат / инвентарен №", required: true }, { name: "type", label: "Дейност", type: "select", options: ["Ремонт", "Профилактика", "Калибриране", "Техническа проверка"] },
      { name: "date", label: "Дата", type: "date" }, { name: "provider", label: "Сервиз / изпълнител" }, { name: "issue", label: "Проблем / заявка", type: "textarea" },
      { name: "result", label: "Сервизен протокол", type: "textarea" }, { name: "next", label: "Следваща профилактика", type: "date" }] },
  { key: "staff-assignments", group: "Управление на персонала", title: "Длъжности и разпределение", description: "Работно разпределение по отделения. Не създава профил за вход и не съдържа заплати или лични досиета.", titleField: "employee",
    statuses: ["Активно", "Временно", "Приключено"],
    fields: [{ name: "employee", label: "Служител", required: true }, { name: "position", label: "Длъжност" },
      { name: "ward", label: "Отделение", type: "select", options: WARDS }, { name: "qualification", label: "Специалност / квалификация" },
      { name: "start", label: "От дата", type: "date" }, { name: "end", label: "До дата", type: "date" }, { name: "notes", label: "Работни задължения", type: "textarea" }] },
  { key: "appointments", group: "Регистратура", title: "Часове и регистратура", description: "Записване на часове, пристигане и проследяване на прегледите.", titleField: "service",
    statuses: ["Записан", "Пристигнал", "Приключен", "Отменен"],
    fields: [P, { name: "service", label: "Преглед / услуга", required: true }, { name: "date", label: "Дата", type: "date" },
      { name: "time", label: "Час", type: "time" }, { name: "doctor", label: "Лекар", type: "select", options: DOCTOR_NAMES }, { name: "office", label: "Кабинет" },
      { name: "phone", label: "Телефон за връзка" }, { name: "notes", label: "Бележки", type: "textarea" }] },
  { key: "emergency", group: "Клиники и отделения", title: "Спешен прием", description: "Регистър на спешните посещения с ръчно въведен приоритет и оказана помощ.", titleField: "complaints",
    statuses: ["Приет", "В преглед", "Хоспитализиран", "Освободен"],
    fields: [P, { name: "complaints", label: "Оплаквания", type: "textarea", required: true }, { name: "date", label: "Дата", type: "date" },
      { name: "time", label: "Час на прием", type: "time" }, { name: "priority", label: "Приоритет (определен от лекар)", type: "select", options: ["Незабавен", "Спешен", "Неотложен"] },
      { name: "doctor", label: "Приемащ лекар" }, { name: "pulse", label: "Пулс", type: "number" }, { name: "pressure", label: "Кръвно налягане" },
      { name: "diagnosis", label: "Диагноза" }, { name: "care", label: "Оказана помощ", type: "textarea" }, { name: "conclusion", label: "Заключение", type: "textarea" }] },
  { key: "hospitalizations", group: "Пациенти", title: "Хоспитализации", description: "История на хоспитализациите и престоя.", titleField: "diagnosis",
    statuses: ["Активна", "Изписан", "Преведен", "Починал"],
    fields: [P, { name: "ward", label: "Отделение", type: "select", options: WARDS }, { name: "admitted", label: "Приет на", type: "date" },
      { name: "discharged", label: "Изписан на", type: "date" }, { name: "diagnosis", label: "Диагноза", required: true },
      { name: "pathway", label: "Клинична пътека №" }, { name: "doctor", label: "Лекуващ лекар" }] },
  { key: "insurance", group: "Пациенти", title: "Здравноосигурителен статус", description: "Проверка и история на осигурителния статус.", titleField: "source",
    statuses: ["Осигурен", "Неосигурен", "Прекъснати права"],
    fields: [P, { name: "date", label: "Дата на проверка", type: "date" }, { name: "source", label: "Източник", type: "select", options: ["НЗОК", "НАП", "Ръчна проверка"] },
      { name: "notes", label: "Бележки", type: "textarea" }] },

  { key: "beds", group: "Клиники и отделения", title: "Легла", description: "Управление на леглата по отделения.", titleField: "bed",
    statuses: ["Свободно", "Заето", "Почистване", "Ремонт"],
    fields: [{ name: "bed", label: "Легло №", required: true }, { name: "ward", label: "Отделение", type: "select", options: WARDS },
      { name: "room", label: "Стая" }, { name: "type", label: "Тип", type: "select", options: ["Стандартно", "Интензивно", "Детско", "Изолатор"] }, P] },
  { key: "movements", group: "Клиники и отделения", title: "Движение на пациенти", description: "Прием, преместване и изписване.", titleField: "type",
    statuses: ["Изпълнено", "Планирано", "Отказано"],
    fields: [P, { name: "type", label: "Движение", type: "select", options: ["Прием", "Преместване", "Изписване"], required: true },
      { name: "from", label: "От отделение", type: "select", options: ["—", ...WARDS] }, { name: "to", label: "Към отделение", type: "select", options: ["—", ...WARDS] },
      { name: "date", label: "Дата", type: "date" }, { name: "doctor", label: "Лекар" }] },
  { key: "ehr", group: "Клиники и отделения", title: "История на заболяването", description: "Електронна история на болестта и декурзуси.", titleField: "diagnosis",
    statuses: ["Отворена", "Приключена"],
    fields: [P, { name: "ward", label: "Отделение", type: "select", options: WARDS }, { name: "diagnosis", label: "Диагноза", required: true },
      { name: "icd", label: "МКБ-10" }, { name: "date", label: "Дата", type: "date" }, { name: "decursus", label: "Декурзус / ход на заболяването", type: "textarea" }] },
  { key: "therapies", group: "Клиники и отделения", title: "Назначени терапии", description: "Лекарства и процедури, назначени на пациенти.", titleField: "medication",
    statuses: ["Активна", "Спряна", "Завършена"],
    fields: [P, { name: "medication", label: "Медикамент / процедура", required: true }, { name: "dose", label: "Доза" },
      { name: "frequency", label: "Честота" }, { name: "start", label: "От", type: "date" }, { name: "end", label: "До", type: "date" }, { name: "doctor", label: "Назначил" }] },
  { key: "schedules", group: "Клиники и отделения", title: "Графици и дежурства", description: "Графици за лекари, сестри и дежурства.", titleField: "employee",
    statuses: ["Планирано", "Потвърдено", "Отменено"],
    fields: [{ name: "employee", label: "Служител", required: true }, { name: "role", label: "Длъжност", type: "select", options: ["Лекар", "Медицинска сестра", "Санитар", "Акушерка"] },
      { name: "date", label: "Дата", type: "date" }, { name: "shift", label: "Смяна", type: "select", options: ["Дневна 08–20", "Нощна 20–08", "Дежурство 24ч"] },
      { name: "ward", label: "Отделение", type: "select", options: WARDS }] },

  { key: "lab", group: "Параклиника и лаборатории", title: "Клинична лаборатория", description: "Заявки и резултати.", titleField: "test", statuses: LAB_ST, fields: labFields(LABS[0]!) },
  { key: "micro", group: "Параклиника и лаборатории", title: "Микробиология", description: "Посявки и антибиограми.", titleField: "test", statuses: LAB_ST, fields: labFields(LABS[1]!) },
  { key: "patho", group: "Параклиника и лаборатории", title: "Патоанатомия", description: "Хистология и цитология.", titleField: "test", statuses: LAB_ST, fields: labFields(LABS[2]!) },
  { key: "imaging", group: "Параклиника и лаборатории", title: "Образна диагностика (PACS)", description: "Рентген, КТ, ЯМР, ехография.", titleField: "test", statuses: LAB_ST, fields: labFields(LABS[3]!) },

  { key: "stock", group: "Аптека и склад", title: "Наличности", description: "Лекарства, консумативи и медицински изделия.", titleField: "item",
    statuses: ["Налично", "Под минимум", "Изчерпано", "Изтекъл срок"],
    fields: [{ name: "item", label: "Артикул", required: true }, { name: "type", label: "Вид", type: "select", options: ["Лекарство", "Консуматив", "Медицинско изделие"] },
      { name: "batch", label: "Партида" }, { name: "expiry", label: "Годен до", type: "date" }, { name: "qty", label: "Количество", type: "number" },
      { name: "unit", label: "Мярка", type: "select", options: ["бр.", "оп.", "мл", "амп.", "фл."] }, { name: "min", label: "Минимум", type: "number" }, { name: "sespa", label: "Код СЕСПА" }] },
  { key: "dispensing", group: "Аптека и склад", title: "Изписване на медикаменти", description: "Към пациенти или отделения.", titleField: "item",
    statuses: ["Заявено", "Изписано", "Отказано"],
    fields: [P, { name: "ward", label: "Отделение", type: "select", options: WARDS }, { name: "item", label: "Артикул", required: true },
      { name: "qty", label: "Количество", type: "number" }, { name: "date", label: "Дата", type: "date" }] },
  { key: "sespa", group: "Аптека и склад", title: "СЕСПА проследяване", description: "Верификация и деактивиране на уникални идентификатори.", titleField: "product",
    statuses: ["Чака", "Верифициран", "Деактивиран", "Грешка"],
    fields: [{ name: "product", label: "Продукт", required: true }, { name: "gtin", label: "GTIN" }, { name: "serial", label: "Сериен №" },
      { name: "batch", label: "Партида" }, { name: "action", label: "Операция", type: "select", options: ["Верификация", "Деактивиране", "Реактивиране"] }] },

  { key: "nzok", group: "НЗОК / НЗИС / НОИ", title: "НЗОК отчети (XML)", description: "Клинични пътеки и процедури за отчет.", titleField: "pathway", export: "xml",
    statuses: ["Чернова", "Изпратен", "Приет", "Отхвърлен"],
    fields: [P, { name: "period", label: "Период (ГГГГ-ММ)" }, { name: "pathway", label: "КП / процедура №", required: true },
      { name: "procedure", label: "Наименование" }, { name: "amount", label: "Сума (лв.)", type: "number" }] },
  { key: "nzis", group: "НЗОК / НЗИС / НОИ", title: "НЗИС рецепти и направления", description: "Електронни рецепти, направления и КЕП.", titleField: "content", export: "xml",
    statuses: ["Чернова", "Подписан с КЕП", "Изпратен", "Изпълнен"],
    fields: [P, { name: "type", label: "Документ", type: "select", options: ["е-Рецепта", "е-Направление", "е-Имунизация"] },
      { name: "content", label: "Медикамент / изследване", required: true }, { name: "nrn", label: "НРН №" }, { name: "date", label: "Дата", type: "date" }] },
  { key: "noi", group: "НЗОК / НЗИС / НОИ", title: "НОИ болнични листове", description: "Електронни болнични листове.", titleField: "number", export: "xml",
    statuses: ["Чернова", "Изпратен", "Приет"],
    fields: [P, { name: "number", label: "Болничен лист №", required: true }, { name: "from", label: "От", type: "date" },
      { name: "to", label: "До", type: "date" }, { name: "days", label: "Дни", type: "number" }, { name: "icd", label: "МКБ-10" }] },

  { key: "invoices", group: "Финанси и каса", title: "Фактури", description: "Издаване и проследяване на фактури.", titleField: "number",
    statuses: ["Неплатена", "Платена", "Анулирана"],
    fields: [{ name: "number", label: "Фактура №", required: true }, { name: "client", label: "Получател" }, P,
      { name: "date", label: "Дата", type: "date" }, { name: "amount", label: "Сума без ДДС (лв.)", type: "number" },
      { name: "payment", label: "Плащане", type: "select", options: ["В брой", "Карта", "Банков превод"] }] },
  { key: "cashbox", group: "Финанси и каса", title: "Каса", description: "Приходи и разходи по касови апарати.", titleField: "description",
    statuses: ["Приключено", "Отворено"],
    fields: [{ name: "type", label: "Вид", type: "select", options: ["Приход", "Разход"] }, { name: "description", label: "Основание", required: true },
      { name: "amount", label: "Сума (лв.)", type: "number" }, { name: "date", label: "Дата", type: "date" }, { name: "register", label: "Касов апарат", type: "select", options: ["Каса 1 – Регистратура", "Каса 2 – Спешно"] }] },
  { key: "paid", group: "Финанси и каса", title: "Платен прием", description: "Платени прегледи и услуги.", titleField: "service",
    statuses: ["Чака плащане", "Платено", "Отказано"],
    fields: [P, { name: "service", label: "Услуга", required: true }, { name: "price", label: "Цена (лв.)", type: "number" }, { name: "date", label: "Дата", type: "date" }] },
];

export const getModule = (key: string) => MODULES.find((m) => m.key === key);

export type ModuleRecord = {
  id: string; module: string; title: string; status: string; patient_id: string | null;
  data: Record<string, string>; created_at: string; updated_at: string;
};

const db = supabase as unknown as { from: (t: string) => any };

export const moduleQuery = (key: string) => queryOptions({
  queryKey: ["module", key],
  queryFn: async (): Promise<ModuleRecord[]> => {
    const { data, error } = await db.from("module_records").select("*").eq("module", key).order("updated_at", { ascending: false });
    if (error) throw error;
    return data ?? [];
  },
});

export const allModulesQuery = queryOptions({
  queryKey: ["module", "__all"],
  queryFn: async (): Promise<ModuleRecord[]> => {
    const { data, error } = await db.from("module_records").select("*");
    if (error) throw error;
    return data ?? [];
  },
});

export async function saveRecord(def: ModuleDef, id: string | null, status: string, patientId: string | null, data: Record<string, string>) {
  const title = data[def.titleField] || def.title;
  if (id) {
    const { data: saved, error } = await db.from("module_records").update({ status, patient_id: patientId, data, title }).eq("id", id).select("*").single();
    if (error) throw error;
    return saved as ModuleRecord;
  } else {
    const { data: u } = await supabase.auth.getUser();
    if (!u.user) throw new Error("Не сте влезли в системата.");
    const { data: saved, error } = await db.from("module_records").insert({ module: def.key, status, patient_id: patientId, data, title, created_by: u.user.id }).select("*").single();
    if (error) throw error;
    return saved as ModuleRecord;
  }
}

export async function deleteRecord(id: string) {
  const { error } = await db.from("module_records").delete().eq("id", id);
  if (error) throw error;
}

const esc = (s: string) => String(s ?? "").replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" })[c]!);

export function toXml(def: ModuleDef, rows: ModuleRecord[], patientName: (id: string | null) => string) {
  const items = rows.map((r) => {
    const f = def.fields.filter((x) => x.type !== "patient").map((x) => `    <${x.name}>${esc(r.data[x.name] ?? "")}</${x.name}>`).join("\n");
    return `  <record id="${r.id}" status="${esc(r.status)}">\n    <patient>${esc(patientName(r.patient_id))}</patient>\n${f}\n  </record>`;
  }).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<report institution="МБАЛ – Балчик" module="${def.key}" generated="${new Date().toISOString()}">\n${items}\n</report>\n`;
}

export function toCsv(def: ModuleDef, rows: ModuleRecord[], patientName: (id: string | null) => string) {
  const q = (s: string) => `"${String(s ?? "").replace(/"/g, '""')}"`;
  const head = [...def.fields.map((f) => f.label), "Статус"].map(q).join(";");
  const body = rows.map((r) => [...def.fields.map((f) => (f.type === "patient" ? patientName(r.patient_id) : r.data[f.name] ?? "")), r.status].map(q).join(";"));
  return "\uFEFF" + [head, ...body].join("\n");
}

export function buildModuleDocument(def: ModuleDef, row: ModuleRecord, patient?: Patient): HospitalDocument {
  const isReferral = def.key === "referrals";
  const fields = def.fields.filter((f) => f.type !== "patient" && row.data[f.name]).map((f) => ({ label: f.label, value: row.data[f.name] ?? "" }));
  return {
    kind: isReferral ? "referral" : "summary",
    title: isReferral ? "НАПРАВЛЕНИЕ ЗА СПЕЦИАЛИЗИРАН ПРЕГЛЕД" : (row.data["type"] || "МЕДИЦИНСКИ ДОКУМЕНТ").toLocaleUpperCase("bg"),
    subtitle: isReferral ? `${row.data["specialty"] ?? ""} · ${row.data["doctor"] ?? ""}` : "МБАЛ – Балчик · Регистратура",
    number: row.data["number"] || row.title,
    date: row.data["date"] || row.created_at.slice(0, 10),
    sections: [
      ...(patient ? [{ heading: "Данни за пациента", fields: [
        { label: "Име, презиме, фамилия", value: patient.fullName }, { label: "ЕГН", value: patient.egn },
        { label: "Дата на раждане", value: `${patient.birthDate} (${patient.age} г.)` }, { label: "Телефон", value: patient.phone },
        { label: "Адрес", value: `${patient.city}, ${patient.address}` }, { label: "Алергии", value: patient.allergies },
      ] }] : []),
      { heading: isReferral ? "Насочване и клинични данни" : "Съдържание на документа", fields },
      { heading: "Статус", body: [row.status] },
    ],
    footerNote: "Вътрешен документ на МБАЛ – Балчик. Не удостоверява изпращане или регистрация в НЗИС.",
    signedBy: row.data["issuer_name"] || row.data["doctor"] || "Регистратура",
    fileName: `${isReferral ? "Направление" : row.data["type"] || "Документ"} - ${patient?.fullName ?? row.title}.docx`,
  };
}

export function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}
