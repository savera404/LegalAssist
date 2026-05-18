export function ExplanationBlock({ subClause }: any) {
  return (
    <>
      <h3 className="font-instrument text-lg font-semibold text-white mt-3 mb-2">
        Explanation
      </h3>

      <div className="bg-bgGray rounded-lg p-4 text-gray-200">
        {subClause.explanationEnglish && (
          <p className="font-hedvig">{subClause.explanationEnglish}</p>
        )}

        {subClause.explanationUrdu && (
          <p className="mt-3 text-right text-gray-300 font-urdu text-lg">
            {subClause.explanationUrdu}
          </p>
        )}
      </div>
    </>
  );
}