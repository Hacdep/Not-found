// components/IssueList.tsx
// "Shubhali belgilar" ro‘yxati. JWT dekoderi va xat tahlilchisi uni bir xil ko‘rinishda chiqaradi.

export function IssueList({ issues, empty }: { issues: string[]; empty: string }) {
  return (
    <div>
      <h3 className="mb-2 font-bold">Shubhali belgilar</h3>
      {issues.length > 0 ? (
        <ul className="list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-danger wrap-anywhere">
          {issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      ) : (
        <p className="text-sm leading-relaxed text-muted">{empty}</p>
      )}
    </div>
  );
}
