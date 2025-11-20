export default function Comment({ comment }) {
  return (
    <div className="flex items-start space-x-3 p-3 hover:bg-gray-50 rounded-lg transition-colors">
      <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full flex items-center justify-center text-xl flex-shrink-0">
        {comment.avatar}
      </div>
      <div className="flex-1">
        <div className="bg-gray-100 rounded-xl px-4 py-3">
          <h4 className="font-semibold text-gray-900 text-sm mb-1">{comment.author}</h4>
          <p className="text-gray-800 text-sm">{comment.content}</p>
        </div>
        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
          <span>{comment.time}</span>
          <button className="hover:text-blue-600 font-medium">Like</button>
          <button className="hover:text-blue-600 font-medium">Reply</button>
        </div>
      </div>
    </div>
  );
}
