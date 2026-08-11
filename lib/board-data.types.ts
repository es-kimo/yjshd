export type BoardPost = {
  slug: string;
  title: string;
  createdAt: string;
  pinned: boolean;
};

export type BoardData = {
  /** 공지 우선, 그 안에서 최신순으로 이미 정렬되어 있습니다. */
  posts: BoardPost[];
};
