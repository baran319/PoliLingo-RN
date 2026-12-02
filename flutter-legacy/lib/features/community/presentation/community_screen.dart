import 'package:easy_localization/easy_localization.dart';
import 'package:flutter/material.dart';
import '../../../app/theme/app_theme.dart';

class CommunityScreen extends StatefulWidget {
  const CommunityScreen({super.key});

  @override
  State<CommunityScreen> createState() => _CommunityScreenState();
}

class _CommunityScreenState extends State<CommunityScreen>
    with SingleTickerProviderStateMixin {
  late TabController _tabController;

  @override
  void initState() {
    super.initState();
    _tabController = TabController(length: 3, vsync: this);
  }

  @override
  void dispose() {
    _tabController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: AppColors.background,
      appBar: AppBar(
        title: Text('community.title'.tr()),
        actions: [
          IconButton(
            icon: const Icon(Icons.edit_outlined),
            onPressed: () => _showNewPostDialog(context),
          ),
        ],
        bottom: TabBar(
          controller: _tabController,
          labelColor: AppColors.communityColor,
          unselectedLabelColor: AppColors.textHint,
          indicatorColor: AppColors.communityColor,
          tabs: [
            Tab(text: 'community.feed'.tr()),
            Tab(text: 'community.events'.tr()),
            Tab(text: 'community.groups'.tr()),
          ],
        ),
      ),
      body: TabBarView(
        controller: _tabController,
        children: [_FeedTab(), _EventsTab(), _GroupsTab()],
      ),
    );
  }

  void _showNewPostDialog(BuildContext context) {
    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) => Container(
        padding: EdgeInsets.only(
          bottom: MediaQuery.of(context).viewInsets.bottom,
        ),
        decoration: const BoxDecoration(
          color: AppColors.surface,
          borderRadius: BorderRadius.vertical(top: Radius.circular(24)),
        ),
        child: Padding(
          padding: const EdgeInsets.all(20),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'community.share_title'.tr(),
                style: TextStyle(
                  fontSize: 18,
                  fontWeight: FontWeight.w700,
                  color: AppColors.textPrimary,
                ),
              ),
              const SizedBox(height: 16),
              TextField(
                autofocus: true,
                maxLines: 4,
                decoration: InputDecoration(
                  hintText: 'community.compose_hint'.tr(),
                ),
              ),
              const SizedBox(height: 16),
              Row(
                children: [
                  OutlinedButton.icon(
                    onPressed: () {},
                    icon: const Icon(Icons.image_outlined, size: 18),
                    label: Text('community.photo'.tr()),
                    style: OutlinedButton.styleFrom(
                      foregroundColor: AppColors.communityColor,
                      side: const BorderSide(color: AppColors.communityColor),
                    ),
                  ),
                  const Spacer(),
                  ElevatedButton(
                    onPressed: () => Navigator.pop(context),
                    style: ElevatedButton.styleFrom(
                      backgroundColor: AppColors.communityColor,
                    ),
                    child: Text('community.post'.tr()),
                  ),
                ],
              ),
              const SizedBox(height: 8),
            ],
          ),
        ),
      ),
    );
  }
}

final List<Map<String, dynamic>> _posts = [
  {
    'author': 'Sarah M.',
    'initials': 'SM',
    'color': Color(0xFF6C3FFB),
    'time': '2h ago',
    'content':
        'Just got my residence permit approved! It took exactly 3 weeks. The appointment was at Fatih immigration office. The staff were very helpful 🎉',
    'likes': 34,
    'comments': 12,
    'tag': 'Residence',
    'tagColor': AppColors.primary,
    'liked': false,
  },
  {
    'author': 'Ahmed K.',
    'initials': 'AK',
    'color': Color(0xFF00ACC1),
    'time': '5h ago',
    'content':
        'Quick tip: Garanti BBVA opened my account in just 45 minutes with only my passport + tax number. Way faster than I expected. Highly recommend them for internationals!',
    'likes': 28,
    'comments': 8,
    'tag': 'Banking',
    'tagColor': AppColors.secondary,
    'liked': true,
  },
  {
    'author': 'Maria L.',
    'initials': 'ML',
    'color': Color(0xFF2E7D32),
    'time': '1d ago',
    'content':
        'Does anyone know if the Cerrahpaşa hospital has English-speaking doctors? I need to see a specialist and my Turkish is very basic 😅',
    'likes': 15,
    'comments': 23,
    'tag': 'Health',
    'tagColor': AppColors.sosColor,
    'liked': false,
  },
  {
    'author': 'Lena V.',
    'initials': 'LV',
    'color': Color(0xFFFF6F00),
    'time': '2d ago',
    'content':
        'Istanbul is incredible! Just did the Bosphorus cruise for the first time. If you haven\'t done it yet - it\'s only 25 TL and the views are amazing. Perfect for getting to know the city 🌊',
    'likes': 67,
    'comments': 19,
    'tag': 'City Life',
    'tagColor': AppColors.communityColor,
    'liked': false,
  },
];

class _FeedTab extends StatefulWidget {
  @override
  State<_FeedTab> createState() => _FeedTabState();
}

class _FeedTabState extends State<_FeedTab> {
  late List<Map<String, dynamic>> posts;

  @override
  void initState() {
    super.initState();
    posts = _posts.map((p) => Map<String, dynamic>.from(p)).toList();
  }

  @override
  Widget build(BuildContext context) {
    return ListView.separated(
      padding: const EdgeInsets.all(16),
      itemCount: posts.length,
      separatorBuilder: (_, _) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final post = posts[index];
        return Container(
          padding: const EdgeInsets.all(16),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Author row
              Row(
                children: [
                  Container(
                    width: 40,
                    height: 40,
                    decoration: BoxDecoration(
                      color: post['color'] as Color,
                      borderRadius: BorderRadius.circular(12),
                    ),
                    child: Center(
                      child: Text(
                        post['initials'] as String,
                        style: const TextStyle(
                          color: Colors.white,
                          fontWeight: FontWeight.w700,
                          fontSize: 14,
                        ),
                      ),
                    ),
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text(
                          post['author'] as String,
                          style: const TextStyle(
                            fontSize: 14,
                            fontWeight: FontWeight.w700,
                            color: AppColors.textPrimary,
                          ),
                        ),
                        Text(
                          post['time'] as String,
                          style: const TextStyle(
                            fontSize: 11,
                            color: AppColors.textHint,
                          ),
                        ),
                      ],
                    ),
                  ),
                  Container(
                    padding: const EdgeInsets.symmetric(
                      horizontal: 8,
                      vertical: 3,
                    ),
                    decoration: BoxDecoration(
                      color: (post['tagColor'] as Color).withValues(alpha: 0.1),
                      borderRadius: BorderRadius.circular(8),
                    ),
                    child: Text(
                      post['tag'] as String,
                      style: TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w700,
                        color: post['tagColor'] as Color,
                      ),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 12),
              // Content
              Text(
                post['content'] as String,
                style: const TextStyle(
                  fontSize: 14,
                  color: AppColors.textPrimary,
                  height: 1.55,
                ),
              ),
              const SizedBox(height: 14),
              // Actions
              Row(
                children: [
                  GestureDetector(
                    onTap: () => setState(() {
                      post['liked'] = !(post['liked'] as bool);
                      post['likes'] =
                          (post['likes'] as int) +
                          (post['liked'] as bool ? 1 : -1);
                    }),
                    child: Row(
                      children: [
                        Icon(
                          (post['liked'] as bool)
                              ? Icons.favorite_rounded
                              : Icons.favorite_border_rounded,
                          color: (post['liked'] as bool)
                              ? Colors.red
                              : AppColors.textHint,
                          size: 20,
                        ),
                        const SizedBox(width: 5),
                        Text(
                          '${post['likes']}',
                          style: TextStyle(
                            fontSize: 13,
                            color: (post['liked'] as bool)
                                ? Colors.red
                                : AppColors.textHint,
                            fontWeight: FontWeight.w600,
                          ),
                        ),
                      ],
                    ),
                  ),
                  const SizedBox(width: 20),
                  Row(
                    children: [
                      const Icon(
                        Icons.comment_outlined,
                        color: AppColors.textHint,
                        size: 20,
                      ),
                      const SizedBox(width: 5),
                      Text(
                        '${post['comments']}',
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppColors.textHint,
                          fontWeight: FontWeight.w600,
                        ),
                      ),
                    ],
                  ),
                  const Spacer(),
                  const Icon(
                    Icons.share_outlined,
                    color: AppColors.textHint,
                    size: 20,
                  ),
                ],
              ),
            ],
          ),
        );
      },
    );
  }
}

final List<Map<String, dynamic>> _events = [
  {
    'title': 'Language Exchange Night',
    'date': 'Sat, Oct 25 • 19:00',
    'location': 'Kadıköy Cultural Center, Istanbul',
    'attendees': 47,
    'emoji': '🗣️',
    'color': AppColors.aiColor,
  },
  {
    'title': 'Erasmus Welcome Party',
    'date': 'Sun, Oct 26 • 20:00',
    'location': 'Bogazici University Campus',
    'attendees': 120,
    'emoji': '🎉',
    'color': AppColors.communityColor,
  },
  {
    'title': 'Turkish Cooking Class',
    'date': 'Wed, Oct 29 • 15:00',
    'location': 'Beyoğlu, Istanbul',
    'attendees': 18,
    'emoji': '🍽️',
    'color': AppColors.guidesColor,
  },
  {
    'title': 'Bosphorus Boat Tour',
    'date': 'Sat, Nov 1 • 10:00',
    'location': 'Eminönü Pier, Istanbul',
    'attendees': 35,
    'emoji': '⛵',
    'color': AppColors.secondary,
  },
];

class _EventsTab extends StatelessWidget {
  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: _events.length,
      itemBuilder: (context, index) {
        final event = _events[index];
        return Container(
          margin: const EdgeInsets.only(bottom: 14),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(20),
            border: Border.all(color: AppColors.border),
          ),
          child: Column(
            children: [
              // Event header
              Container(
                padding: const EdgeInsets.all(16),
                decoration: BoxDecoration(
                  color: (event['color'] as Color).withValues(alpha: 0.08),
                  borderRadius: const BorderRadius.vertical(
                    top: Radius.circular(20),
                  ),
                ),
                child: Row(
                  children: [
                    Text(
                      event['emoji'] as String,
                      style: const TextStyle(fontSize: 32),
                    ),
                    const SizedBox(width: 12),
                    Expanded(
                      child: Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          Text(
                            event['title'] as String,
                            style: const TextStyle(
                              fontSize: 16,
                              fontWeight: FontWeight.w700,
                              color: AppColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: 4),
                          Text(
                            event['date'] as String,
                            style: TextStyle(
                              fontSize: 13,
                              color: event['color'] as Color,
                              fontWeight: FontWeight.w600,
                            ),
                          ),
                        ],
                      ),
                    ),
                  ],
                ),
              ),
              // Event details
              Padding(
                padding: const EdgeInsets.all(16),
                child: Row(
                  children: [
                    const Icon(
                      Icons.location_on_outlined,
                      size: 14,
                      color: AppColors.textHint,
                    ),
                    const SizedBox(width: 4),
                    Expanded(
                      child: Text(
                        event['location'] as String,
                        style: const TextStyle(
                          fontSize: 13,
                          color: AppColors.textSecondary,
                        ),
                      ),
                    ),
                    Container(
                      padding: const EdgeInsets.symmetric(
                        horizontal: 10,
                        vertical: 4,
                      ),
                      decoration: BoxDecoration(
                        color: (event['color'] as Color).withValues(alpha: 0.1),
                        borderRadius: BorderRadius.circular(10),
                      ),
                      child: Row(
                        children: [
                          Icon(
                            Icons.people_outline_rounded,
                            size: 14,
                            color: event['color'] as Color,
                          ),
                          const SizedBox(width: 4),
                          Text(
                            'community.attendees'.tr(
                              namedArgs: {'count': '${event['attendees']}'},
                            ),
                            style: TextStyle(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              color: event['color'] as Color,
                            ),
                          ),
                        ],
                      ),
                    ),
                    const SizedBox(width: 10),
                    ElevatedButton(
                      onPressed: () {},
                      style: ElevatedButton.styleFrom(
                        backgroundColor: event['color'] as Color,
                        padding: const EdgeInsets.symmetric(
                          horizontal: 14,
                          vertical: 8,
                        ),
                        minimumSize: Size.zero,
                        tapTargetSize: MaterialTapTargetSize.shrinkWrap,
                      ),
                      child: Text(
                        'community.join'.tr(),
                        style: const TextStyle(fontSize: 13),
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

final List<Map<String, dynamic>> _groups = [
  {
    'name': 'Istanbul Students',
    'members': 1240,
    'emoji': '🏙️',
    'desc': 'General group for all students in Istanbul',
    'color': AppColors.primary,
    'joined': true,
  },
  {
    'name': 'Erasmus Turkey',
    'members': 890,
    'emoji': '🇪🇺',
    'desc': 'Erasmus exchange students across Turkey',
    'color': AppColors.aiColor,
    'joined': true,
  },
  {
    'name': 'Arabic Speakers 🇸🇦',
    'members': 456,
    'emoji': '🌙',
    'desc': 'Community for Arabic-speaking students',
    'color': AppColors.secondary,
    'joined': false,
  },
  {
    'name': 'Ankara Students',
    'members': 620,
    'emoji': '🏛️',
    'desc': 'Students based in the capital Ankara',
    'color': AppColors.guidesColor,
    'joined': false,
  },
  {
    'name': 'Football League',
    'members': 180,
    'emoji': '⚽',
    'desc': 'Weekly football matches for international students',
    'color': AppColors.communityColor,
    'joined': false,
  },
];

class _GroupsTab extends StatefulWidget {
  @override
  State<_GroupsTab> createState() => _GroupsTabState();
}

class _GroupsTabState extends State<_GroupsTab> {
  late List<Map<String, dynamic>> groups;

  @override
  void initState() {
    super.initState();
    groups = _groups.map((g) => Map<String, dynamic>.from(g)).toList();
  }

  @override
  Widget build(BuildContext context) {
    return ListView.builder(
      padding: const EdgeInsets.all(16),
      itemCount: groups.length,
      itemBuilder: (context, index) {
        final group = groups[index];
        final joined = group['joined'] as bool;
        return Container(
          margin: const EdgeInsets.only(bottom: 12),
          padding: const EdgeInsets.all(14),
          decoration: BoxDecoration(
            color: AppColors.surface,
            borderRadius: BorderRadius.circular(18),
            border: Border.all(
              color: joined
                  ? (group['color'] as Color).withValues(alpha: 0.4)
                  : AppColors.border,
            ),
          ),
          child: Row(
            children: [
              Container(
                width: 52,
                height: 52,
                decoration: BoxDecoration(
                  color: (group['color'] as Color).withValues(alpha: 0.1),
                  borderRadius: BorderRadius.circular(16),
                ),
                child: Center(
                  child: Text(
                    group['emoji'] as String,
                    style: const TextStyle(fontSize: 26),
                  ),
                ),
              ),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      group['name'] as String,
                      style: const TextStyle(
                        fontSize: 15,
                        fontWeight: FontWeight.w700,
                        color: AppColors.textPrimary,
                      ),
                    ),
                    const SizedBox(height: 2),
                    Text(
                      group['desc'] as String,
                      style: const TextStyle(
                        fontSize: 11,
                        color: AppColors.textSecondary,
                      ),
                      maxLines: 1,
                      overflow: TextOverflow.ellipsis,
                    ),
                    const SizedBox(height: 4),
                    Text(
                      'community.members'.tr(
                        namedArgs: {'count': '${group['members']}'},
                      ),
                      style: const TextStyle(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        color: AppColors.textHint,
                      ),
                    ),
                  ],
                ),
              ),
              const SizedBox(width: 8),
              GestureDetector(
                onTap: () => setState(() => group['joined'] = !joined),
                child: AnimatedContainer(
                  duration: const Duration(milliseconds: 200),
                  padding: const EdgeInsets.symmetric(
                    horizontal: 14,
                    vertical: 8,
                  ),
                  decoration: BoxDecoration(
                    color: joined
                        ? (group['color'] as Color).withValues(alpha: 0.1)
                        : group['color'] as Color,
                    borderRadius: BorderRadius.circular(10),
                    border: joined
                        ? Border.all(color: group['color'] as Color)
                        : null,
                  ),
                  child: Text(
                    joined
                        ? 'community.joined'.tr()
                        : 'community.join'.tr(),
                    style: TextStyle(
                      fontSize: 12,
                      fontWeight: FontWeight.w700,
                      color: joined ? group['color'] as Color : Colors.white,
                    ),
                  ),
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}
