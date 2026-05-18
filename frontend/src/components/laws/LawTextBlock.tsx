export function LawTextBlock({ subClause, index }: any) {
  return (
    <>
      <h3 className="font-instrument text-lg font-semibold text-white mb-2">
        The Law Text
      </h3>

      <div className="bg-bgGray rounded-lg p-4 border-l-4 border-primary text-gray-200">
        <div className="flex items-start gap-2">
          <p className="text-primary text-xl md:text-3xl font-bold mb-2 flex-shrink-0">
            {subClause.subClauseNumber || index + 1}
          </p>
          <p className="font-hedvig">{subClause.lawTextEnglish}</p>
        </div>

        <p className="mt-3 text-right text-gray-300 font-urdu text-lg">
          {subClause.lawTextUrdu}
        </p>
      </div>
    </>
  );
}