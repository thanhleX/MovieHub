import 'dotenv/config';
import {
  AuthProvider,
  MovieType,
  PrismaClient,
  ReactionType,
  Role,
  VideoSourceType,
} from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  const defaultPasswordHash = await bcrypt.hash('MovieHub@123', 10);

  const usersData = [
    {
      email: 'admin@moviehub.local',
      username: 'admin',
      displayName: 'MovieHub Admin',
      role: Role.ADMIN,
    },
    {
      email: 'mod@moviehub.local',
      username: 'moderator',
      displayName: 'VOZ Moderator',
      role: Role.MODERATOR,
    },
    {
      email: 'alice@moviehub.local',
      username: 'alice_cine',
      displayName: 'Alice Nguyen',
      role: Role.USER,
    },
    {
      email: 'bob@moviehub.local',
      username: 'bob_vozer',
      displayName: 'Bob Tran',
      role: Role.USER,
    },
  ];

  const usersByUsername = new Map<string, string>();

  for (const u of usersData) {
    const user = await prisma.user.upsert({
      where: { email: u.email },
      update: {
        displayName: u.displayName,
        role: u.role,
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
      },
      create: {
        email: u.email,
        username: u.username,
        displayName: u.displayName,
        role: u.role,
        isEmailVerified: true,
        emailVerifiedAt: new Date(),
        authAccounts: {
          create: {
            provider: AuthProvider.LOCAL,
            providerAccountId: u.email,
            passwordHash: defaultPasswordHash,
          },
        },
      },
    });
    usersByUsername.set(u.username, user.id);
  }

  const genresData = [
    { name: 'Hành Động', slug: 'hanh-dong', tmdbId: 28 },
    { name: 'Khoa Học Viễn Tưởng', slug: 'khoa-hoc-vien-tuong', tmdbId: 878 },
    { name: 'Chính Kịch', slug: 'chinh-kich', tmdbId: 18 },
    { name: 'Phiêu Lưu', slug: 'phieu-luu', tmdbId: 12 },
    { name: 'Giật Gân', slug: 'giat-gan', tmdbId: 53 },
    { name: 'Hoạt Hình', slug: 'hoat-hinh', tmdbId: 16 },
  ];

  const genresBySlug = new Map<string, string>();
  for (const g of genresData) {
    const genre = await prisma.genre.upsert({
      where: { slug: g.slug },
      update: { name: g.name, tmdbId: g.tmdbId },
      create: g,
    });
    genresBySlug.set(g.slug, genre.id);
  }

  const mcuFranchise = await prisma.franchise.upsert({
    where: { slug: 'marvel-cinematic-universe' },
    update: {},
    create: {
      name: 'Marvel Cinematic Universe',
      slug: 'marvel-cinematic-universe',
      description: 'Vũ trụ điện ảnh Marvel gồm các phim lẻ, series và special.',
    },
  });

  const endgameMovie = await prisma.movie.upsert({
    where: { slug: 'avengers-endgame-2019' },
    update: {},
    create: {
      franchiseId: mcuFranchise.id,
      franchiseOrder: 1,
      type: MovieType.MOVIE,
      title: 'Avengers: Hồi Kết',
      originalTitle: 'Avengers: Endgame',
      slug: 'avengers-endgame-2019',
      overview:
        'Sau cú búng tay của Thanos, các Avengers còn lại tập hợp lần cuối để đảo ngược thảm họa.',
      releaseYear: 2019,
      durationMins: 181,
      country: 'United States',
      isFeatured: true,
      isPublished: true,
      genres: {
        create: [
          { genreId: genresBySlug.get('hanh-dong')! },
          { genreId: genresBySlug.get('khoa-hoc-vien-tuong')! },
          { genreId: genresBySlug.get('phieu-luu')! },
        ],
      },
    },
  });

  const endgameEp = await prisma.episode.upsert({
    where: {
      movieId_slug: { movieId: endgameMovie.id, slug: 'full-movie' },
    },
    update: {},
    create: {
      movieId: endgameMovie.id,
      episodeNumber: 1,
      title: 'Full Movie',
      slug: 'full-movie',
      durationMins: 181,
      videoSources: {
        create: [
          {
            label: 'HLS Demo Stream',
            type: VideoSourceType.EXTERNAL_URL,
            url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            sortOrder: 1,
          },
        ],
      },
    },
  });

  const lokiSeries = await prisma.movie.upsert({
    where: { slug: 'loki-2021' },
    update: {},
    create: {
      franchiseId: mcuFranchise.id,
      franchiseOrder: 2,
      type: MovieType.SERIES,
      title: 'Loki',
      originalTitle: 'Loki',
      slug: 'loki-2021',
      overview: 'Thần lừa lọc Loki đối mặt với tổ chức TVA sau khi đánh cắp khối Tesseract.',
      releaseYear: 2021,
      durationMins: 50,
      country: 'United States',
      isFeatured: true,
      isPublished: true,
      genres: {
        create: [
          { genreId: genresBySlug.get('khoa-hoc-vien-tuong')! },
          { genreId: genresBySlug.get('chinh-kich')! },
        ],
      },
    },
  });

  const lokiSeason1 = await prisma.season.upsert({
    where: {
      movieId_seasonNumber: { movieId: lokiSeries.id, seasonNumber: 1 },
    },
    update: {},
    create: {
      movieId: lokiSeries.id,
      seasonNumber: 1,
      title: 'Season 1',
      releaseYear: 2021,
    },
  });

  const lokiEp1 = await prisma.episode.upsert({
    where: {
      movieId_slug: { movieId: lokiSeries.id, slug: 's1e1-glorious-purpose' },
    },
    update: {},
    create: {
      movieId: lokiSeries.id,
      seasonId: lokiSeason1.id,
      episodeNumber: 1,
      title: 'Tập 1: Glorious Purpose',
      slug: 's1e1-glorious-purpose',
      durationMins: 51,
      videoSources: {
        create: [
          {
            label: 'HLS Demo Stream',
            type: VideoSourceType.EXTERNAL_URL,
            url: 'https://test-streams.mux.dev/x36xhzz/x36xhzz.m3u8',
            sortOrder: 1,
          },
        ],
      },
    },
  });

  const aliceId = usersByUsername.get('alice_cine')!;
  const bobId = usersByUsername.get('bob_vozer')!;

  const existingCommentCount = await prisma.movieComment.count({
    where: { movieId: endgameMovie.id },
  });
  if (existingCommentCount === 0) {
    const parentComment = await prisma.movieComment.create({
      data: {
        authorId: aliceId,
        movieId: endgameMovie.id,
        content: 'Cảnh cổng không gian mở ra cuối phim vẫn nổi da gà mỗi lần xem lại!',
        reactionCount: 1,
        replyCount: 1,
      },
    });
    await prisma.movieCommentReaction.create({
      data: {
        commentId: parentComment.id,
        userId: bobId,
        type: ReactionType.LOVE,
      },
    });
    await prisma.movieComment.create({
      data: {
        authorId: bobId,
        movieId: endgameMovie.id,
        parentId: parentComment.id,
        content: 'Chuẩn luôn, đoạn Avengers Assemble đỉnh nhất MCU.',
      },
    });
    await prisma.movieComment.create({
      data: {
        authorId: bobId,
        episodeId: lokiEp1.id,
        content: 'Tập 1 mở đầu TVA rất cuốn, nhịp phim gãy gọn.',
      },
    });
  }

  const categoriesData = [
    {
      name: 'Thảo luận Phim & Series',
      slug: 'thao-luan-phim-series',
      description: 'Review, phân tích tình tiết, thuyết âm mưu về các bộ phim và vũ trụ điện ảnh.',
      sortOrder: 1,
    },
    {
      name: 'Review Không Spoiler',
      slug: 'review-khong-spoiler',
      description: 'Đánh giá nhanh phim mới ra rạp / streaming.',
      sortOrder: 2,
    },
    {
      name: 'Chuyện Trò Linh Tinh',
      slug: 'chuyen-tro-linh-tinh',
      description: 'Chủ đề tự do ngoài lề điện ảnh, tương tự f17 VOZ.',
      sortOrder: 3,
    },
  ];

  const categoriesBySlug = new Map<string, string>();
  for (const c of categoriesData) {
    const cat = await prisma.forumCategory.upsert({
      where: { slug: c.slug },
      update: { name: c.name, description: c.description, sortOrder: c.sortOrder },
      create: c,
    });
    categoriesBySlug.set(c.slug, cat.id);
  }

  const mcuThread = await prisma.forumThread.upsert({
    where: { slug: 'thao-luan-thu-tu-xem-mcu-chuan-nhat' },
    update: {},
    create: {
      categoryId: categoriesBySlug.get('thao-luan-phim-series')!,
      authorId: aliceId,
      franchiseId: mcuFranchise.id,
      movieId: endgameMovie.id,
      title: 'Thảo luận thứ tự xem MCU chuẩn nhất cho người mới',
      slug: 'thao-luan-thu-tu-xem-mcu-chuan-nhat',
      content:
        'Mọi người thấy nên cày theo thứ tự phát hành hay thứ tự dòng thời gian (chronological) để cảm nhận Endgame trọn vẹn nhất?',
      postCount: 1,
      reactionCount: 1,
    },
  });

  const existingPosts = await prisma.forumPost.count({ where: { threadId: mcuThread.id } });
  if (existingPosts === 0) {
    await prisma.forumPost.create({
      data: {
        threadId: mcuThread.id,
        authorId: bobId,
        content: 'Nên xem theo ngày phát hành để không bị spoil post-credit nhé các thím.',
      },
    });
    await prisma.forumReaction.create({
      data: {
        userId: bobId,
        threadId: mcuThread.id,
        type: ReactionType.LIKE,
      },
    });
  }

  await prisma.forumThread.upsert({
    where: { slug: 'cuoi-tuan-cac-bac-thuong-xem-gi-giai-tri' },
    update: {},
    create: {
      categoryId: categoriesBySlug.get('chuyen-tro-linh-tinh')!,
      authorId: bobId,
      title: 'Cuối tuần các bác thường làm gì ngoài cày phim?',
      slug: 'cuoi-tuan-cac-bac-thuong-xem-gi-giai-tri',
      content: 'Mình thì pha ly cà phê ngồi lướt forum hóng chuyện với anh em.',
    },
  });

  console.log('Seed completed:', {
    users: usersData.length,
    genres: genresData.length,
    movies: [endgameMovie.slug, lokiSeries.slug],
    episodes: [endgameEp.slug, lokiEp1.slug],
    forumCategories: categoriesData.length,
  });
}

main()
  .catch((error) => {
    console.error('Seed failed:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
