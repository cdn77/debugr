# Algorithm for searching across multiple entry types in conjunction

While Elasticsearch allows searching across multiple indices at once, it doesn't directly allow
anything resembling SQL JOINs. In order to enable search criteria spanning multiple entry types in
conjunction (using "match all", i.e. logic "AND"), we need to get our hands dirty.

The TL;DR idea is that we need to first search by each entry type's criteria individually and then
join the result ourselves. In order to make search efficient, we're trying to be smart about the
order in which we search.

1. The cardinality of all entry types configured for the selected backend is analyzed first. We use
   the term "cardinality" to mean the total count of documents across all indexes matching each
   entry type over the last week. This initial analysis is done globally for each backend and cached
   for 6 hours.
2. Then the normalized cardinalities of entry types included in the search criteria are derived:
   - First, cardinality values for entry types which are _not_ included in the search criteria or
     which are `<1` are discarded.
   - The lowest cardinality which is `>=1` is determined.
   - Then, all the remaining cardinality values are divided by the lowest cardinality, resulting in
     values which are all ratios `>=1`.
3. The search filters for each entry type are sorted by cardinality in ascending order - we want to
   begin by searching across entry types with the lowest number of documents, because those are the
   most likely to limit the number of search results we get. Entry types which don't have a
   normalized cardinality value at that stage are sorted first.
4. Then we run the individual searches for each entry type. We accumulate a set of task IDs found in
   each search result, and filter subsequent searches to only include entries with matching task
   IDs. We limit the size of each search by the current number of unique task IDs, multiplied by the
   cardinality, multiplied by 2 to give us some headroom. The idea here is that each subsequent
   search result can only _lower_ the final number of results which match all the specified
   criteria, so if the first search matched only a few entries, there's no need to fetch drastically
   more entries on each subsequent step.
5. Finally, we group the results by task ID, filtering out entries which belong to a task but not
   one that matched all the specified criteria, and sort everything by timestamp.
