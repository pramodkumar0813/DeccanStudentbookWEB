import {
  User,
  Circle,
  BookOpen,
  Book,
  Heart,
  Mic,
  Bookmark,
  Target,
  Activity,
  Monitor,
  Map,
  Globe,
  TrendingUp,
  PenTool,
  CheckSquare,
  Shield,
  FileText
} from 'react-feather'

const staticItems = [
  {
    id: 'mainpage',
    title: 'Academy',
    icon: <BookOpen size={12} />,
    navLink: '/mainpage'
  }
]

const categories = [
  { title: 'Subjects', icon: <Book size={12} /> },
  { title: 'Health Tips', icon: <Heart size={12} /> },
  { title: 'Spoken English', icon: <Mic size={12} /> },
  { title: 'Moral Stories', icon: <Bookmark size={12} /> },
  { title: 'Science Projects', icon: <Activity size={12} /> },
  { title: 'Software', icon: <Monitor size={12} /> },
  { title: 'Career Route Map', icon: <Map size={12} /> },
  { title: 'Current Affairs', icon: <Globe size={12} /> },
  { title: 'Trending News', icon: <TrendingUp size={12} /> },
  { title: 'Drawing', icon: <PenTool size={12} /> },
  { title: 'Guidelines', icon: <CheckSquare size={12} /> },
  { title: 'Law', icon: <Shield size={12} /> },
  { title: 'Dictionary', icon: <FileText size={12} /> },
  { title: 'Yoga Tips', icon: <User size={12} /> },
  { title: 'Sports', icon: <Target size={12} /> },
  { title: 'Blogs', icon: <Circle size={12} /> }
]

const dynamicItems = categories.map((item, index) => ({
  id: index.toString(),
  title: item.title,
  icon: item.icon,
  navLink: `/academy/${index}`
}))


export default [...staticItems, ...dynamicItems]
